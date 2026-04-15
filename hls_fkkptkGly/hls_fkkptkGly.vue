<template>
    <div class="fkkptk" v-loading="fkkptk.loading">
      <el-row>
        <el-col></el-col>
        <el-col>
          <el-table :data="fkkptk.list"
                    border
                    stripe
                    height="50vh"
                    :size="fkkptk.size.table"
          >
            <el-table-column type="index" label="序号" align="center" width="55"></el-table-column>
            <template v-for="(field,index) in fkkptk.orders">
              {{void(head = fkkptk.headers[field])}}
              <el-table-column :key="index"
                               v-if="head.show"
                               align="center"
                               :width="head.width"
              >
                <template slot="header">
                  <el-link type="danger" :underline="false" v-if="head.required">*</el-link>
                  {{head.label}}
                </template>
                <template slot-scope="scope">
                  {{void(header = fkkptk.headers[field])}}
                  <el-input v-if="header.type=='input'"
                            v-model.number="scope.row[field]"
                            :readonly="header.readonly"
                            :disabled="header.readonly"
                            :type="header.elType"
                            :placeholder="header.placeholder"
                            :size="fkkptk.size.input"
                            @input="dataInput(scope.row,field,scope.$index);"
                            style="text-align: right;"
                  >
                    <template v-if="field=='fkbl'||field=='kpbl'" slot="append">%</template>
                  </el-input>
                  <el-checkbox v-if="header.type=='checkbox'"
                               v-model="scope.row[field]"
                               :size="fkkptk.size.input"
                  ></el-checkbox>
                  <el-autocomplete v-if="header.type=='search'"
                                   v-model="scope.row[field]"
                                   :size="fkkptk.size.input"
                                   :fetch-suggestions="searchFq"
                                   :placeholder="header.placeholder"
                                   @select="((item)=>setSearch(item,scope.$index))"
                                   @blur="fqBlur(scope.row);"
                                   popper-class="searchBox"
                  >
                    <i slot="suffix"
                       class="el-icon-search"
                       style="margin-top:10px;cursor:pointer;"
                       @click="selectFq(scope.$index);"
                    ></i>
                  </el-autocomplete>
                  <el-select v-if="header.type=='select'"
                             v-model="scope.row[field]"
                             :size="fkkptk.size.input" clearable
                  >
                    <el-option v-for="(option,index) in header.options"
                               :key="index"
                               :label="option"
                               :value="option"
                    ></el-option>
                  </el-select>
                </template>
              </el-table-column>
            </template>
          </el-table>
        </el-col>
        <el-col style="text-align: right;padding:2em 1em;">
          <el-button :size="fkkptk.size.button" @click="doCancel">取消</el-button>
          <el-button type="primary" :size="fkkptk.size.button" @click="doSave">保存</el-button>
        </el-col>
      </el-row>
      <select-dialog :show="fkkptk.fq.show"
                     title="选择分期"
                     :search="loadFq"
                     :header="fkkptk.fq.headers"
                     @confirm="setSelect"
                     @close="closeSelect"
      ></select-dialog>
      <slot :data="fkkptk"></slot>
    </div>
  </template>
  
  <script>
  import axios from "../../utils/http";
  import {fccopen as fco} from "../../utils/fccopen";
  import {fengerUtils as fus} from "../../utils/fengerUtils";
  import selectDialog from "../../utils/common/selectDialog";
  
  export default {
    name: "fkkptkGly",
    components: {
      selectDialog,
    },
    props: {
      elePropObj: {
        type: Object,
        default: () => ({dialogTitle:"付款开票条款",username: "lijun1@cloudcc.com", password: "cloudcc2022"}),
      },
      eleEventObj: {
        type: Object,
        default: () => ({
          myCreated: `function created(self) {
             // self即this,本组件的vue实例
            }`,
          myMounted: `function mounted(self) {
             // self即this,本组件的vue实例
            }`,
          myDestroyed: `function destroyed(self) {
             // self即this,本组件的vue实例
            }`,
          myMouseover: `function myMouseover(self) {
             // self即this,本组件的vue实例
            }`,
        }),
      },
      version: {
        type: String,
        default: "",
      },
    },
    data() {
      return {
        //自定义data开始
        console: {
          log() {
          },
          error() {
          },
          warn() {
          },
        },
        fkkptk: {
          loading: false,
          warnedSystemToyun: false,
          size: {
            input: "small",
            table: "small",
            button: "small"
          },
          base: {},
          user: {id: "0052022C312B2C9XDI7v"},
          list:[],
          orders:["fktk","fkbl","fkje","kpbl","kpje","kpsd","kjbhVal","fqmc",],
          headers:{
            fktk:{
              label:"付款条款",
              show:true,
              type:"input",
              elType:"text",
              readonly:true,
              required:false,
            },
            fkbl:{
              label:"付款比例（%）",
              show:true,
              type:"input",
              elType:"number",
              readonly:false,
              required:false,
              append:"%",
            },
            fkje:{
              label:"付款金额（元）",
              show:true,
              type:"input",
              elType:"number",
              readonly:false,
              required:false,
            },
            kpje:{
              label:"开票金额（元）",
              show:true,
              type:"input",
              elType:"number",
              readonly:false,
              required:true,
            },
            kpbl:{
              label:"开票比例（%）",
              show:true,
              type:"input",
              elType:"number",
              readonly:false,
              required:true,
              append:"%",
            },
            kpsd:{
              label:"开票时点",
              show:true,
              type:"select",
              readonly:false,
              required:false,
              options:["付款前","付款后"],
            },
            kjbhVal:{
              label:"开具保函",
              show:true,
              type:"checkbox",
              readonly:false,
              required:false,
              width:80,
            },
            fqmc:{
              label:"分期",
              show:true,
              type:"search",
              readonly:false,
            },
          },
          fq:{
            i:-1,
            show:false,
            headers:[
              {
                field:"name",
                label:"名称",
                readonly:true,
              },
              {
                field:"sjname",
                label:"商机",
                readonly:true,
              },
              {
                field:"fqs",
                label:"分期数",
                readonly:true,
              },
              {
                field:"hte",
                label:"合同额（元）",
                readonly:true,
              },
            ],
            list:[],
          },
        },
        //自定义data结束
        fullscreenLoading: false,
        componentInfo: {
          component: "fkkptk-component-gly",
          // 按钮
          compName: "付款开票条款(Gly)",
          icon: "#icon-anniu",
          sort: 1,
          bizType: "组件类型",
          compDesc: "付款开票条款增删改查(Gly)",
          /* 组件分类：
  * private：私有组件（自己组织可见）
  * beta：组件测试版本
  */
          category: "private", // public  private
          version: "0.0.1",
        },
        style: {
          unit: "px",
          width: 72,
          height: 38,
          top: 0,
          left: 0,
          rotate: 0,
          opacity: 1,
        },
        styleOption: {
          word: {
            lable: "label.help",
            type: "word",
            link: "https://zucfl0psd6.feishu.cn/wiki/wikcnJNCCWZB05fOrvRkBuNQ7re",
          },
          unit: {
            lable: "label.custom.unit",
            type: "option",
            options: [
              {
                value: "px",
                label: "label.custom.pixel",
              },
              {
                value: "%",
                label: "label.percent",
              },
              {
                value: "hw",
                label: "label.custom.viewport",
              },
            ],
          },
          width: {
            lable: "label.custom.width",
            type: "input",
            inputType: "number",
          },
          height: {
            lable: "label.custom.height",
            type: "input",
            inputType: "number",
          },
          top: {
            lable: "label.dev.y.coordinate",
            type: "input",
            inputType: "number",
          },
          left: {
            lable: "label.dev.x.coordinate",
            type: "input",
            inputType: "number",
          },
        },
        propObj: {
          id: "",
          pageApi: "createPage",
          defaultValue: "Button",
          type: "primary",
          fontSize: 16,
          dialogTitle:"付款开票条款",
          username: "lijun1@cloudcc.com",
          password: "cloudcc2022",
          functionContent: `function test(conext,value) {
              let requestParams = {
                className: "TestUpdate", // 类名 string
                methodName: "queryGao", // 方法名 string
                params: [
                  {
                    "argType": "java.lang.String",
                    "argValue": "1111",
                  },
                  {
                    "argType": "java.lang.String",
                    "argValue": "2222",
                  }
                ], // 请求参数
              };
              return requestParams;
          }`,
          handleComponentId: "",
          axiosAddres: "http://localhost:8080/api/pc/1.0/school/add",
          returnBody: `function test(self,res) {
              console.log(res)
              if (res.returnCode == 200 || "1" == res.returnCode) {
                self.$message({
                  message: "提交成功",
                  type: "success",
                });
              }
          }`,
          style: "",
        },
        propOption: {
          username: {
            lable: "管理员账号",
            type: "input",
          },
          password: {
            lable: "管理员密码",
            type: "input",
          },
          dialogTitle: {
            lable: "弹窗标题",
            type: "input",
          },
          style: {
            lable: "label.style",
            type: "input",
          },
          defaultValue: {
            lable: "label.dev.defaultvalue",
            type: "defaultValueInput",
          },
          type: {
            lable: "label.dev.button.type",
            type: "option",
            options: [
              {
                value: "primary",
                label: "primary",
              },
              {
                value: "success",
                label: "success",
              },
              {
                value: "info",
                label: "info",
              },
              {
                value: "warning",
                label: "warning",
              },
              {
                value: "danger",
                label: "danger",
              },
            ],
          },
          fontSize: {
            lable: "label.dev.font.size",
            type: "input",
            inputType: "number",
          },
          handleComponentId: {
            lable: "label.dev.associated.compid",
            type: "input",
          },
          functionContent: {
            lable: "label.dev.request.body",
            type: "code",
          },
          axiosAddres: {
            lable: "label.dev.interface.address",
            type: "code",
          },
          returnBody: {
            lable: "label.dev.return.body",
            type: "code",
          },
        },
        events: {
          myCreated: `function created(self) {
             // self即this,本组件的vue实例
            }`,
          myMounted: `function mounted(self) {
             // self即this,本组件的vue实例
            }`,
          myDestroyed: `function destroyed(self) {
             // self即this,本组件的vue实例
            }`,
          myMouseover: `function myMouseover(self) {
             // self即this,本组件的vue实例
            }`,
        },
        eventsOption: {
          myCreated: {
            lable: "label.dev.created",
            type: "code",
          },
          myMounted: {
            lable: "label.dev.mounted",
            type: "code",
          },
          myDestroyed: {
            lable: "label.dev.destroyed",
            type: "code",
          },
          myMouseover: {
            lable: "label.dev.mouseover",
            type: "code",
          },
        },
        animations: [],
        groupStyle: {},
        isLock: false,
      };
    },
    computed: {
      //计算属性 类似于data概念
    },
    watch: {
      //监控data中的数据变化
      "elePropObj": {
        handler(newObj, oldObj) {
          this.console.log(newObj, oldObj);
        },
        immediate: true,
        deep: true
      }
    },
    created() {
      this.$Components.set(this.elePropObj.id, this);
      if (this.$Components.get("editMode") == "edit") {
        // 编辑模式不触发
        return;
      }
      let myCreated = eval("(false || " + this.eleEventObj.myCreated + ")");
      myCreated(this);
      this.createdInit();
    },
    mounted() {
      if (this.$Components.get("editMode") == "edit") {
        // 编辑模式不触发
        return;
      }
      let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
      myMounted(this);
      this.mountedInit();
    },
    destroyed() {
      let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
      myDestroyed(this);
    },
    methods: {
      myMouseover() {
        let mouseoverEvent = eval(
            "(false || " + this.eleEventObj.myMouseover + ")"
        );
        mouseoverEvent(this);
      },
      returnBodyHandle(res) {
        let self = this;
        let getReturnBody = eval("(false || " + this.elePropObj.returnBody + ")");
        getReturnBody(self, res);
      },
      handleClick() {
        if (
            null == this.elePropObj.handleComponentId ||
            "" == this.elePropObj.handleComponentId
        ) {
          return;
        }
        let components = this.elePropObj.handleComponentId
            .split(",")
            .map((item) => {
              return this.$Components.get(item);
            });
        let test = eval("(false || " + this.elePropObj.functionContent + ")");
        let body = test(
            this.$Components.get(this.elePropObj.pageApi),
            ...components
        );
        if (this.elePropObj.axiosAddres && body) {
          this.handleAxios(this.elePropObj.axiosAddres, body);
        }
      },
      handleAxios(path, params) {
        this.fullscreenLoading = true;
        axios
            .postLight(path, params)
            .then(
                (res) => {
                  this.fullscreenLoading = false;
                  this.returnBodyHandle(res);
                },
                (err) => {
                  this.fullscreenLoading = false;
                  this.$message({
                    message: err,
                    type: "error",
                  });
                }
            )
            .catch((error) => {
              this.fullscreenLoading = false;
              this.$message({
                message: error,
                type: "error",
              });
            });
      },
      createdInit() {
        fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
        let detailId = fus.getDetailId();
        if (detailId) {
          this.fkkptk.base.id = detailId;
        }
        let userId = fus.getUserId();
        if (userId) {
          this.fkkptk.user.id = userId;
        }
        this.testLog();
        this.loadBaseData();
      },
      mountedInit() {
        console.warn("今天是", fus.dateFormat('yyyy年MM月dd日 HH时mm分ss秒', new Date()));
        console.warn("当前组件：hls_fkkptkGly.vue");
      },
      loadBaseData() {
        let open = fco.open();
        let userId = this.fkkptk.user.id;
        let user = open.select().from("ccuser").where("id='" + userId + "'").one();
        this.fkkptk.user = user;
        this.console.log("loadBaseData", "user", user);
        let baseId = this.fkkptk.base.id;
        let base = open.select().from("quote").where("id='" + baseId + "'").one();
        this.fkkptk.base = base;
        this.console.log("loadBaseData","base", base);
        let fqs=open.select().from("hhfq").where(`bjd='${baseId}' and is_deleted=0 order by createdate`).list();
        this.console.log("loadBaseData.fqs", fqs);
        this.fkkptk.headers.fqmc.show=fqs.length>1;
        let fq={id:"",name:""};
        if(fqs.length>0){
          fq=fqs[0];
        }
        let fqHte={};
        for(let ifq of fqs){
          fqHte[ifq.id]=Number(ifq.hte);
        }
        this.console.log("loadBaseData.fqHte", fqHte);
        let view="select fkkptk.*,hhfq.name as fqmc,hhfq.hte as fqHte from fkkptk left join hhfq on hhfq.id=fkkptk.fq " +
            "and hhfq.bjd=fkkptk.bjd";
        let list=open.select().from("fkkptk",view).where(`bjd='${baseId}' and is_deleted=0 order by fqmc,name`).list();
        for(let item of list){
          item.kjbh=item.kjbh=="true"?"true":"false";
          item.kjbhVal=item.kjbh=="true"?true:false;
          item.old={...item};
          if(!item.fq){
            item.fq=fq.id;
            item.fqmc=fq.name;
          }
        }
        this.fkkptk.list=list;
        this.console.log("loadBaseData.list", list);
      },
      dataInput(item,field,index){
        let toFixed=val=>{
          if((val+"").indexOf(".")>-1){
            let val1=(val+"").split(".")[1];
            if(val1.length>2){
              return val.toFixed(2);
            }
          }
          return val;
        };
        let columns=this.fkkptk.orders;
        let obj={};
        for(let f of columns){
          obj[f]=item[f];
        }
        let list=this.fkkptk.list;
        let zhte=item.fqhte||0;
        if(field=="fkbl"){
          let max=100;
          for(let i=0;i<list.length;i++){
            if(i==index){
              continue;
            }
            let data=list[i];
            if(data.fq==item.fq){
              let bl=data.fkbl||0;
              max-=bl;
            }
          }
          this.console.log("dataInput",field,item[field],"max",max);
          if(item.fkbl>max){
            item.fkbl=max;
          }
          if(item.fkbl<0){
            item.fkbl=0;
          }
          item.fkbl=toFixed(item.fkbl);
          let fkbl=item.fkbl/100;
          item.fkje=fkbl*zhte;
          item.fkje=toFixed(item.fkje);
          this.console.log("item.fkbl/100*zhte=",`${item.fkbl}/100*${zhte}=`,item.fkje);
        }else if(field=="kpbl"){
          let max=100;
          for(let i=0;i<list.length;i++){
            if(i==index){
              continue;
            }
            let data=list[i];
            if(data.fq==item.fq){
              let bl=data.kpbl||0;
              max-=bl;
            }
          }
          this.console.log("dataInput",field,item[field],"max",max);
          if(item.kpbl>max){
            item.kpbl=max;
          }
          if(item.kpbl<0){
            item.kpbl=0;
          }
          item.kpbl=toFixed(item.kpbl);
          let kpbl=item.kpbl||0;
          if(kpbl>0&&!item.kpsd){
            item.kpsd="付款前";
          }
          let bl=item.kpbl/100;
          item.kpje=bl*zhte;
          item.kpje=toFixed(item.kpje);
          this.console.log("item.kpbl/100*zhte=",`${item.kpbl}/100*${zhte}=`,item.kpje);
        }else if(field=="fkje"){
          let max=zhte*1;
          for(let i=0;i<list.length;i++){
            if(i==index){
              continue;
            }
            let data=list[i];
            if(data.fq==item.fq){
              let val=data.fkje||0;
              max-=val;
            }
          }
          this.console.log("dataInput",field,item[field],"max",max);
          if(item.fkje>max){
            item.fkje=max;
          }
          if(item.fkje<0){
            item.fkje=0;
          }
          item.fkje=toFixed(item.fkje);
          item.fkbl=item.fkje/zhte*100;
          item.fkbl=toFixed(item.fkbl);
          this.console.log("item.fkje/zhte*100=",`${item.fkje}/${zhte}*100=`,item.fkbl);
        }else if(field=="kpje"){
          let max=zhte*1;
          for(let i=0;i<list.length;i++){
            if(i==index){
              continue;
            }
            let data=list[i];
            if(data.fq==item.fq){
              let val=data.kpje||0;
              max-=val;
            }
          }
          this.console.log("dataInput",field,item[field],"max",max);
          if(item.kpje>max){
            item.kpje=max;
          }
          if(item.kpje<0){
            item.kpje=0;
          }
          item.kpje=toFixed(item.kpje);
          item.kpbl=item.kpje/zhte*100;
          item.kpbl=toFixed(item.kpbl);
          this.console.log("item.kpje/zhte*100=",`${item.kpje}/${zhte}*100=`,item.kpbl);
        }
        this.console.log("dataInput",JSON.stringify(obj));
      },
      searchFq(keyword,load){
        let baseId=this.fkkptk.base.id;
        this.console.log("searchFq",baseId,keyword);
        let items=fco.open().select().from("hhfq").where(`bjd='${baseId}' and name like '%${keyword}%' and is_deleted=0 limit 10`).list();
        for(let item of items){
          item.value=item.name;
        }
        load(items);
      },
      setSearch(item,i){
        this.fkkptk.list[i].fqmc=item.name;
        this.fkkptk.list[i].fq=item.id;
        this.console.log("setSearch",item,i,this.fkkptk.list[i]);
      },
      fqBlur(item){
        let value=item.fqmc;
        if(value){
          let baseId=this.fkkptk.base.id;
          let fq=fco.open().select().from("hhfq").where(`is_deleted=0 and bjd='${baseId}' and name like '%${value}%'`).one();
          if(fq){
            item.fqmc=fq.name;
            item.fq=fq.id;
          }else{
            item.fqmc="";
            item.fq="";
          }
        }else{
          item.fq="";
        }
      },
      selectFq(i){
        this.fkkptk.fq.i=i;
        this.fkkptk.fq.show=true;
      },
      loadFq(option){
        let open=fco.open();
        let baseId=this.fkkptk.base.id;
        let keyword=option.keyword;
        let current=option.current||1;
        let size=option.size||10;
        this.console.log("loadFq",keyword,current,size);
        let result={list:[],total:0};
        let view="select hhfq.*,Opportunity.name as sjname from hhfq left join Opportunity on Opportunity.id=hhfq.sj";
        result.list=open.select().from("hhfq",view)
            .where(`bjd='${baseId}' and is_deleted=0 and name like '%${keyword}%' limit ${(current-1)*size},${current*size}`)
            .list();
        result.total=open.select().from("hhfq")
            .where(`bjd='${baseId}' and is_deleted=0 and name like '%${keyword}%'`)
            .count();
        return result;
      },
      setSelect(items,dialog){
        let i=this.fkkptk.fq.i;
        this.console.log("setSelect",items,i);
        let item=items[0];
        this.fkkptk.list[i].fqmc=item.name;
        this.fkkptk.list[i].fq=item.id;
        dialog.close=true;
      },
      closeSelect(show){
        this.fkkptk.fq.show = show;
      },
      validate(){
        let headers=this.fkkptk.headers;
        let list=this.fkkptk.list;
        let fq={};
        for(let item of list){
          for(let f of this.fkkptk.orders){
            let header=headers[f];
            if(header.required){
              let val=item[f];
              if(val==null||val==undefined||val===""){
                this.console.log("validate",f,val);
                return header.label+"必填";
              }
            }
          }
          if(!fq[item.fq]){
            fq[item.fq]={name:item.fqmc,data:[]};
          }
          fq[item.fq].data.push({...item});
        }
        for(let id in fq){
          let fkbl = 0;
          let kpbl = 0;
          let obj = fq[id];
          
          for(let data of obj.data){
              data.fkbl = data.fkbl || 0;
              data.kpbl = data.kpbl || 0;
              fkbl += data.fkbl * 1;
              kpbl += data.kpbl * 1;
          }
          
          if(parseFloat(fkbl.toFixed(2)) !== 100){
              return `同一分期【${obj.name}】付款比例之和必须为100%`;
          }
          if(parseFloat(kpbl.toFixed(2)) !== 100){
              return `同一分期【${obj.name}】开票比例之和必须为100%`;
          }
        }
  
        return "";
      },
      doCancel(){
        fus.closeDialog(this.elePropObj.dialogTitle);
      },
      doSave(){
        let err=this.validate();
        if(err){
          this.warnMsg(err);
          return ;
        }

        if(!this.fkkptk.warnedSystemToyun && this.shouldWarnSystemToyun(this.fkkptk.list)){
          const msg = "请注意：投运验收对应的付款类型就是【最终验收款】。若选择【系统投运款】，含义是：里程碑翻牌至 “系统投运”（未验收），就应该回款，请确认。";
          this.$confirm(msg, "提示", {
            confirmButtonText: "我已确认，继续保存",
            cancelButtonText: "返回修改",
            type: "warning",
            closeOnClickModal: false,
          }).then(()=>{
            this.fkkptk.warnedSystemToyun = true;
            this.doSaveCore();
          }).catch(()=>{
          });
          return;
        }

        this.doSaveCore();
      },
      shouldWarnSystemToyun(list){
        if(!Array.isArray(list) || list.length===0){
          return false;
        }
        for(const item of list){
          const fktk = (item && item.fktk) ? (item.fktk+"") : "";
          if(fktk !== "系统投运款"){
            continue;
          }
          const fkbl = this.toNumber(item.fkbl);
          const fkje = this.toNumber(item.fkje);
          if(fkbl !== 0 || fkje !== 0){
            return true;
          }
        }
        return false;
      },
      toNumber(val){
        const n = parseFloat(val);
        return Number.isFinite(n) ? n : 0;
      },
      doSaveCore(){
        let list=this.fkkptk.list;
        this.console.log("doSave",list);
        let updates=[];
        let yfkbls=[];
        let fhkbls=[];
        for(let item of list){
          item.kjbh=item.kjbhVal+"";
          let obj={};
          for(let f in item){
            if(f!="old"){
              if(item[f]!=item.old[f]){
                obj[f]=item[f];
              }
            }
          }
          if(item.fktk.indexOf("预付款")>-1){
            yfkbls.push(item.fkbl);
          }
          if(item.fktk.indexOf("发货款")>-1){
            fhkbls.push(item.fkbl);
          }
          if(JSON.stringify(obj)!="{}"){
            obj.id=item.id;
            updates.push(obj);
          }
        }
        fco.beginTest();
        let flag=fco.open().update("fkkptk").set().list(updates).execute(true);
        if(flag){
          let quote=this.fkkptk.base;
          let yfkbl=yfkbls[0];
          let fhkbl=fhkbls[0];
          for(let bl of yfkbls){
            yfkbl=Math.min(bl,yfkbl);
          }
          for(let bl of fhkbls){
            fhkbl=Math.min(bl,fhkbl);
          }
          let fhqfkbl=yfkbl+fhkbl;
          fco.open().update("quote").set().one({id:quote.id,fhqfkbl:fhqfkbl}).execute(true);
          let sql = `select contract.id from quote left join contract on contract.bjid = quote.id where contract.htsclx ='普通销售合同' and contract.is_deleted ='0' and quote.id='${quote.id}'`;
          let list = fco.open().select().from("contract").sql(sql);
          if(list.length>0){
            let contractid = list[0].id;
              let ceshi = {
                className: 'UpdateHtUtil',
                methodName: 'updateFkkptk',
                params: [
                  {
                    argType: 'java.lang.String',
                    argValue: contractid
                  }
                ],
              }
              this.getAxios(
                window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
                ceshi,
                (res) => {
                  if (res.returnInfo) {
                    this.$message.error(res.returnInfo);
                  } else {
                    console.log(res)
                  }
                })

          }


          this.successMsg("保存成功！",true);
        }else{
          this.errorMsg(fco.message);
        }
        fco.endTest();
      },
      testLog() {
        if (fus.isLocal()) {
          this.console = console;
        }
      },
      getBaseObject(type = "insert") {
        let userId = this.fkkptk.user.id;
        if (type == "update") {
          return {lastModified: userId};
        }
        return {ownerid: userId, createbyid: userId, lastModified: userId};
      },
      warnMsg(msg) {
        this.$message({
          message: msg,
          type: 'warning',
          offset: 50
        });
      },
      getAxios(path, params, fun) {
              this.fullscreenLoading = true
              axios
                .postLight(path, params)
                .then(
                  (res) => {
                    this.fullscreenLoading = false
                    fun(res)
                  },
                  (err) => {
                    this.fullscreenLoading = false
                    this.$message({
                      message: err,
                      type: 'error',
                    })
                  }
                )
                .catch((error) => {
                  this.fullscreenLoading = false
                  this.$message({
                    message: error,
                    type: 'error',
                  })
                })
            },
      successMsg(msg,close) {
        this.$message({
          message: msg,
          type: 'success',
          offset: 50
        });
        if(close){
          fus.refreshList();
          this.doCancel();
        }
      },
      errorMsg(msg) {
        this.$message({
          message: msg,
          type: 'error',
          offset: 50
        });
      }
    }
  };
  </script>
  <style scoped>
  .fkkptk {
    height: 100%;
    width: 100%;
    padding: 5px !important;
    margin: auto;
  }
  .searchBox{
    width:auto !important;;
  }
  </style>
  <style>
  .fkkptk .el-input__inner[type="number"],[aria-label] [type="number"]{
    padding-right:0px;
    text-align: right;
  }
  </style>