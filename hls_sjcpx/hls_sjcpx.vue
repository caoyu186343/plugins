<template>
  <div class="sjcpx" v-loading="sjcpx.loading">
    <el-row>
      <el-col></el-col>
      <el-col>
        <el-table :data="sjcpx.list"
                  border
                  stripe
                  height="50vh"
                  :size="sjcpx.size.table"
        >
          <el-table-column label="操作" align="center" width="55">
            <template slot-scope="scope">
              <el-link type="primary" :underline="false" @click="removeRow(scope.$index);">删除</el-link>
            </template>
          </el-table-column>
          <el-table-column type="index" label="序号" align="center" width="50"></el-table-column>
          <template v-for="(field,index) in sjcpx.orders">
            {{void(head = sjcpx.headers[field])}}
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
                {{void(header = sjcpx.headers[field])}}
                <el-input v-if="header.type=='input'"
                          v-model="scope.row[field]"
                          :readonly="header.readonly"
                          :disabled="header.readonly"
                          :type="header.elType"
                          :placeholder="header.placeholder"
                          :size="sjcpx.size.input"
                          @input="dataInput(scope.row);"
                >
                </el-input>
                <el-select v-if="header.type=='select'"
                           v-model="scope.row[field]"
                           :size="sjcpx.size.input"
                           :placeholder="header.placeholder"
                >
                  <el-option v-for="(option,index) in header.options"
                             :key="index"
                             :label="option.label"
                             :value="option.value"
                  ></el-option>
                </el-select>
                <el-autocomplete v-if="header.type=='search'"
                                 v-model="scope.row[field]"
                                 :size="sjcpx.size.input"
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
              </template>
            </el-table-column>
          </template>
        </el-table>
      </el-col>
      <el-col style="padding:1em;">
        <el-button type="primary" :size="sjcpx.size.button" @click="addRow">增加一行</el-button>
      </el-col>
      <el-col style="text-align: right;padding:2em 1em;">
        <el-button :size="sjcpx.size.button" @click="doCancel">取消</el-button>
        <el-button type="info" :size="sjcpx.size.button" @click="doReset">重置</el-button>
        <el-button type="primary" :disabled="sjcpx.unSave" :size="sjcpx.size.button" @click="doSave">保存</el-button>
      </el-col>
    </el-row>
    <select-dialog :show="sjcpx.fq.show"
                   title="选择分期"
                   :search="loadFq"
                   :header="sjcpx.fq.headers"
                   @confirm="setSelect"
                   @close="closeSelect"
    ></select-dialog>
    <slot :data="sjcpx"></slot>
  </div>
</template>

<script>
import axios from "../../utils/http";
import {fccopen as fco} from "../../utils/fccopen";
import {fengerUtils as fus} from "../../utils/fengerUtils";
import selectDialog from "../../plugin/common/selectDialog";
//import "cloudcc-ccdk/lib/ccdk.min.js"

export default {
  name: "sjcpx",
  components: {
    selectDialog,
  },
  props: {
    elePropObj: {
      type: Object,
      default: () => ({
        dialogTitle: "商机产品线",
        username: "lijun1@cloudcc.com",
        password: "cloudcc2022",
      }),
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
      sjcpx: {
        loading: true,
        size: {
          input: "small",
          table: "small",
          button: "small"
        },
        base: {},
        user: {id: "0052022C312B2C9XDI7v"},
        src:"",
        list:[],
        delData:[],
        removable:false,
        empty:{
          CCObjectAPI:"cpxhh",
          fqmc:"",
          cpx:"",
          yqje:"",
          rate:"13",
          fq:"",
          sjmc:"",
        },
        orders:["fqmc","cpx","yqje","rate",],
        headers:{
          fqmc:{
            label:"分期",
            show:true,
            type:"search",
            readonly:false,
            required:true,
            placeholder:"请选择分期",
          },
          cpx:{
            label:"产品线",
            show:true,
            type:"select",
            readonly:false,
            required:true,
            placeholder:"请选择产品线",
            options:[],
          },
          yqje:{
            label:"预签金额（元）",
            show:true,
            type:"input",
            elType:"number",
            readonly:false,
            required:true,
            placeholder:"请输入预签金额",
          },
          rate:{
            label:"税率(%)",
            show:true,
            type:"select",
            readonly:false,
            required:true,
            placeholder:"请选择税率",
            options:[],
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
        unSave:true,
      },
      //自定义data结束
      fullscreenLoading: false,
      componentInfo: {
        component: "sjcpx-component",
        // 按钮
        compName: "商机产品线",
        icon: "#icon-anniu",
        sort: 1,
        bizType: "组件类型",
        compDesc: "商机产品线",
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
        dialogTitle: "商机产品线",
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
        this.console.log("elePropObj",newObj, oldObj);
      },
      immediate: true,
      deep: true
    },
    "sjcpx.list": {
      handler(newObj) {
        let list=JSON.stringify(newObj);
        let src=this.sjcpx.src;
        this.console.log("sjcpx.list",list==src);
        this.sjcpx.unSave=list==src;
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
      // 接收请求体，访问接口
      let body = test(
          this.$Components.get(this.elePropObj.pageApi),
          ...components
      );
      if (this.elePropObj.axiosAddres && body) {
        this.handleAxios(this.elePropObj.axiosAddres, body);
      }
    },
    /**
     * 网络请求
     */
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
    //自定义方法开始
    createdInit() {
      fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
      let detailId = fus.getDetailId();
      if (detailId) {
        this.sjcpx.base.id = detailId;
      }
      let userId = fus.getUserId();
      if (userId) {
        this.sjcpx.user.id = userId;
      }
      this.testLog();
      this.loadBaseData();
    },
    mountedInit() {
      console.warn("今天是", fus.dateFormat('yyyy年MM月dd日', new Date()));
      console.warn("当前组件：hls_sjcpx.vue");
    },
    loadBaseData() {
      let open = fco.open();
      let userId = this.sjcpx.user.id;
      let user = open.select().from("ccuser").where("id='" + userId + "'").one();
      this.sjcpx.user = user;
      let baseId = this.sjcpx.base.id;
      this.sjcpx.empty.sjmc=baseId;
      let base = open.select().from("Opportunity").where("id='" + baseId + "'").one();
      this.sjcpx.base = base;
      this.console.log("loadBaseData", "user", user, "base", base);
      let fqs=open.select().from("hhfq").where(`sj='${baseId}' and is_deleted=0 order by createdate`).list();
      this.console.log("loadBaseData.fqsl", fqs.length);
      this.sjcpx.headers.fqmc.show=fqs.length>1;
      this.sjcpx.headers.fqmc.required=fqs.length>1;
      let fq={id:"",name:""};
      if(fqs.length>0){
        fq=fqs[0];
      }
      this.sjcpx.empty.fq=fq.id;
      this.sjcpx.empty.fqmc=fq.name;
      let view="select cpxhh.*,hhfq.name as fqmc from cpxhh left join hhfq on hhfq.id=cpxhh.fq";
      let list=open.select().from("cpxhh",view).where(`sjmc='${baseId}' and is_deleted=0 order by createdate`).list();
      for(let item of list){
        item.old={...item};
        this.sjcpx.empty.CCObjectAPI=item.CCObjectAPI;
      }
      this.sjcpx.src=JSON.stringify(list);
      this.sjcpx.list=list;
      this.sjcpx.removable=this.sjcpx.list.length>4;
      this.console.log("loadBaseData.list", list);
      this.loadOptions();
      this.sjcpx.loading=false;
    },
    loadOptions(){
      this.console.log("loadOptions");
      let rates=fco.open().select().from("dataOption").where(`dtype='商机产品线-税率' and is_deleted=0 order by dorder`).list();
      for(let opt of rates){
        opt.label=opt.dlabel;
        opt.value=opt.dvalue;
      }
      if(rates.length==0){
        let slv=[0,3,6,9,13];
        for(let lv of slv){
          rates.push({label:lv,value:lv});
        }
      }
      this.sjcpx.headers.rate.options=rates;
      let cpxs=fco.open().select().from("dataOption").where(`dtype='商机产品线-产品线' and is_deleted=0 order by dorder`).list();
      for(let opt of cpxs){
        opt.label=opt.dlabel;
        opt.value=opt.dvalue;
      }
      this.sjcpx.headers.cpx.options=cpxs;
    },
    dataInput(item){
      let columns=this.sjcpx.orders;
      let obj={};
      for(let f of columns){
        obj[f]=item[f];
      }
      this.console.log("dataInput",JSON.stringify(obj));
    },
    searchFq(keyword,load){
      let baseId=this.sjcpx.base.id;
      this.console.log("searchFq",baseId,keyword);
      let items=fco.open().select().from("hhfq").where(`sj='${baseId}' and name like '%${keyword}%' and is_deleted=0 limit 10`).list();
      for(let item of items){
        item.value=item.name;
      }
      load(items);
    },
    setSearch(item,i){
      this.sjcpx.list[i].fqmc=item.name;
      this.sjcpx.list[i].fq=item.id;
      this.console.log("setSearch",item,i,this.sjcpx.list[i]);
    },
    fqBlur(item){
      let value=item.fqmc;
      if(value){
        let baseId=this.sjcpx.base.id;
        let fq=fco.open().select().from("hhfq").where(`is_deleted=0 and sj='${baseId}' and name like '%${value}%'`).one();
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
      this.sjcpx.fq.i=i;
      this.sjcpx.fq.show=true;
    },
    loadFq(option){
      let open=fco.open();
      let baseId=this.sjcpx.base.id;
      let keyword=option.keyword;
      let current=option.current||1;
      let size=option.size||10;
      this.console.log("loadFq",keyword,current,size);
      let result={list:[],total:0};
      let view="select hhfq.*,Opportunity.name as sjname from hhfq left join Opportunity on Opportunity.id=hhfq.sj";
      result.list=open.select().from("hhfq",view)
          .where(`sj='${baseId}' and is_deleted=0 and name like '%${keyword}%' limit ${(current-1)*size},${current*size}`)
          .list();
      result.total=open.select().from("hhfq")
          .where(`sj='${baseId}' and is_deleted=0 and name like '%${keyword}%'`)
          .count();
      return result;
    },
    setSelect(items,dialog){
      let i=this.sjcpx.fq.i;
      this.console.log("setSelect",items,i);
      let item=items[0];
      this.sjcpx.list[i].fqmc=item.name;
      this.sjcpx.list[i].fq=item.id;
      dialog.close=true;
    },
    closeSelect(show){
      this.sjcpx.fq.show = show;
    },
    validate(){
      let headers=this.sjcpx.headers;
      let list=this.sjcpx.list;
      let r=1;
      for(let item of list){
        for(let f of this.sjcpx.orders){
          let header=headers[f];
          if(header.required){
            let val=item[f];
            if(val==null||val==undefined||val==""){
              return `第${r}行：`+header.placeholder;
            }
          }
        }
        r++;
      }

      return "";
    },
    addRow(){
      let empty=this.sjcpx.empty;
      this.sjcpx.list.push({...empty});
      this.sjcpx.removable=this.sjcpx.list.length>4;
      this.console.log("addRow.removable",this.sjcpx.removable);
    },
    removeRow(i){
      let item=this.sjcpx.list[i];
      let fields=this.sjcpx.orders;
      let needConfirm=false;
      for(let field of fields){
        if(field=="fqmc"){
          continue;
        }
        if(item[field]){
          needConfirm=true;
        }
      }
      if(needConfirm){
        this.$confirm("确定删除此行数据？","删除确认")
            .then(()=>{
              if(item.id){
                this.sjcpx.delData.push({...item});
              }
              this.sjcpx.list.splice(i,1);
              this.sjcpx.removable=this.sjcpx.list.length>4;
              this.console.log("removeRow.removable",this.sjcpx.removable);
            })
            .catch(()=>{});
      }else{
        this.sjcpx.list.splice(i,1);
        this.sjcpx.removable=this.sjcpx.list.length>4;
        this.console.log("removeRow.removable",this.sjcpx.removable);
      }
    },
    doReset(){
      this.$confirm("重置后所有编辑的数据将会还原！","重置确认")
          .then(()=>{
            this.sjcpx.delData=[];
            this.sjcpx.unSave=true;
            this.loadBaseData();
          }).catch(()=>{});
    },
    doCancel(){
      fus.closeDialog(this.elePropObj.dialogTitle);
    },
    doSave(){
      let err=this.validate();
      if(err){
        this.warnMsg(err);
        return false;
      }
      let list=this.sjcpx.list;
      let logInfo=fus.cclog.info();
      logInfo.create("hls_sjcpx.vue");
      let inserts=[];
      let updates=[];
      let delIds=[];
      for(let item of list){
        if(item.id){
          let obj={};
          for(let f in item){
            if(f=="old"){
              continue;
            }
            if(item[f]!=null){
              obj[f]=item[f];
            }
          }
          updates.push(obj);
        }else{
          inserts.push({...item});
        }
      }
      logInfo.log(`新增数据：${fus.o2s(inserts)}`);
      logInfo.log(`修改数据：${fus.o2s(updates)}`);
      for(let item of this.sjcpx.delData){
        delIds.push(item.id);
      }
      logInfo.log(`删除数据：${fus.o2s(delIds)}`);
      fco.beginTest();
      let table=this.sjcpx.empty.CCObjectAPI;
      //let java=fco.callJava();
      let sjid = window.$CCDK.CCDetail.getDetailId();
      let open=fco.open();
      let saved=false;
      this.sjcpx.loading=true;
      if(updates.length>0){
        let flag=true;//open.update(table).set().list(updates).execute(true);
        for(let one of updates){
          flag=open.update(table).set().one(one).execute();
          if(!flag){
            break;
          }
        }
        if(flag){
          /* let data={list:updates};
           let res=java.class("CpxhhUtils").method("batchCalcOld").params()
               .map(data).send();
           if(!res.result){
               saved=false;
               this.errorMsg("修改失败："+res.returnInfo);
           }else{
               saved=true;
               this.successMsg("修改成功！");
           }*/
          saved=true;
          this.successMsg("修改成功！");
          logInfo.log("修改成功");
        }else{
          saved=false;
          this.errorMsg(fco.message);
          logInfo.log(fco.message);
        }
      }
      if(inserts.length>0){
        let flag=true;//open.insert(table).values(inserts).execute();
        for(let one of inserts){
          flag=open.insert(table).value(one).execute();
          if(!flag){
            break;
          }
        }
        if(flag){
          /*let data={list:inserts};
          let res=java.class("CpxhhUtils").method("batchCalcNew").params()
              .map(data).send();
          if(!res.result){
              saved=false;
              this.errorMsg("新增失败："+res.returnInfo);
          }else{
              saved=true;
              this.successMsg("新增成功！");
          }*/
          saved=true;
          this.successMsg("新增成功！");
          logInfo.log("新增成功");
        }else{
          saved=false;
          this.errorMsg(fco.message);
          logInfo.log(fco.message);
        }
      }
      if(delIds.length>0){
        let flag=open.delete(table).ids(delIds).execute();
        if(flag){
          saved=true;
          this.successMsg("删除成功！");
          logInfo.log("删除成功");
        }else{
          saved=false;
          this.errorMsg(fco.message);
          logInfo.log(fco.message);
        }
      }
      if(saved){
        location.reload();
        this.doCancel();
        logInfo.result("保存成功");
        fus.refreshList();
      }else{
        logInfo.result("部分失败");
        this.sjcpx.delData=[];
        this.loadBaseData();
      }
      logInfo.save();
      //fco.endTest();
    },
    testLog() {
      if (fus.isLocal()) {
        this.console = console;
      }
    },
    getBaseObject(type = "insert") {
      let userId = this.sjcpx.user.id;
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
    successMsg(msg) {
      this.$message({
        message: msg,
        type: 'success',
        offset: 50
      });
    },
    errorMsg(msg) {
      this.$message({
        message: msg,
        type: 'error',
        offset: 50
      });
    }
    //自定义方法结束
  }
};
</script>
<style>
.sjcpx {
  height: 100%;
  width: 100%;
  padding: 5px !important;
  margin: auto;
}
.searchBox{
  width:auto !important;;
}
.sjcpx .el-input__inner[type="number"], [aria-label] [type="number"] {
  padding-right: 0px;
}
</style>
