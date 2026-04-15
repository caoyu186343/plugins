<template>
  <div>
    <div>
    <template>
    <b>付款公司名称：</b>
    <span >{{ fkgsmc }}</span>
    &nbsp;&nbsp;
    <b>是否代付：</b>
    <el-select @change="hqhtxxs()" v-model="sfdf" size="mini" style="width: 80px;">
    <el-option label="是" value="是">
      是
    </el-option>
    <el-option label="否" value="否" >
      否
    </el-option>
    </el-select>
    &nbsp;&nbsp;
    <b v-if="this.sfdf=='是'">实际公司名称：</b>
    <el-autocomplete
      v-if="this.sfdf=='是'"
      class="inline-input"
      size="mini"
      v-model="sjgsmc"
      :fetch-suggestions="querySearch"
      placeholder="请输入内容"
      @blur="hqhtxxs()"
      :trigger-on-focus="false"
      @select="handleSelect"
      
    >
    <template slot-scope="{ item }">
    <div class="name">{{item.value}}</div>
    <span class="addr">{{item.khbm}}</span>
    </template>

    </el-autocomplete>
    &nbsp;&nbsp;&nbsp;
    <el-button size="mini" type="primary" @click="fstz">流水确认通知</el-button>
    <el-divider></el-divider>
    <b v-if="this.sfdf=='是'">显示两个公司的合同：</b>
    <el-switch
      v-if="this.sfdf=='是'"
      size="mini"
      v-model="sfxs"
      @change="hqhtxxs()"
      active-color="#13ce66"
      inactive-color="#ff4949">
     </el-switch>
      <br/>
      <br/>
      <el-table
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55">
      </el-table-column>
      <el-table-column
        prop="htbh"
        label="合同编号"
       >
      </el-table-column>
      <el-table-column
        prop="htmc"
        label="合同名称"
        show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="khmc"
        label="公司名称"
        show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="hkzrr"
        label="回款责任人"
        show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="hkzrrgh"
        label="回款责任人工号"
        show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="hte"
        label="合同额"
        show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="yhkje"
        label="已回款金额"
        show-overflow-tooltip>
      </el-table-column>
      <el-table-column
        prop="whkje"
        label="未回款金额"
        show-overflow-tooltip>
      </el-table-column>
      </el-table>
     </template>
    </div>
    </div >
</template >

<script>
import axios from "../utils/http";
export default {
  name: "my-button",
  props: {
    elePropObj: {
      type: Object,
      default: () => ({}),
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
      fullscreenLoading: false,
      componentInfo: {
        component: "hk-tzxs",
        // 按钮
        compName: "回款通知",
        icon: "#icon-anniu",
        sort: 1,
        compDesc: "组件描述信息",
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
      restaurants:[],
      tableData:[],
      sfxs:false,
      sfdf:'否',
      isLock: false,
      fkgsmc:'',
      fkgsmcid:'',
      lsid:'',
      sjgsmc:'',
      hkfzr:[],
    };
  },
  created() {
    this.$Components.set(this.elePropObj.id, this);
    if (this.$Components.get("editMode") == "edit") {
      // 编辑模式不触发
      return;
    }
    let myCreated = eval("(false || " + this.eleEventObj.myCreated + ")");
    myCreated(this);
  },
  mounted() {
    if (this.$Components.get("editMode") == "edit") {
      // 编辑模式不触发
      return;
    }
    let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
    myMounted(this);
   
   //获取id
   this.testGetIds();
   //获取付款公司
   this.hqfkgs();
   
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

    testGetIds() {
      console.log(localStorage.getItem('customPageDialogParams'))
      let idsKey = JSON.parse(localStorage.getItem('customPageDialogParams')).idsKey;
      this.lsid = localStorage.getItem(idsKey);
      console.log(this.lsid);
      if(this.lsid.indexOf(",") != -1){
        this.$message.warning('只能选择一条流水');
        this.gb();
      }
    },
    //获取付款公司
    hqfkgs(){
      let dataObj={
        className:"Hklsqr",
        methodName:"lsqr",
        params:[
        {
            argType:'java.lang.String',
            argValue:this.lsid
          }
        ],
      }

      this.getAxios(
       "https://ap1.apis.cloudcc.cn/api/openCall/common",
        dataObj,
        (res)=>{
          if(res.returnInfo){
            this.$message.error(res.returnInfo)
          }else{
            this.fkgsmc=res.data.message;
            //获取合同
             this.hqhtxxs();
          }
        }
      )
    },
    
    //获取合同信息
    hqhtxxs(){
      if((this.sjgsmc+""!=""&&this.sfdf=='是')||this.sfdf=='否'){
      let dataObj={
        className:"Hklsqr",
        methodName:"hqhtxx",
        params:[
          {
            argType:'java.lang.String',
            argValue:this.fkgsmc
          },
          {
            argType:'java.lang.String',
            argValue:this.sjgsmc+""
          },
          {
            argType:'java.lang.String',
            argValue:this.sfdf
          },
          {
            argType:'java.lang.String',
            argValue:this.sfxs+""
          }
        ],
      }

      this.getAxios(
       "https://ap1.apis.cloudcc.cn/api/openCall/common",
        dataObj,
        (res)=>{
          if(res.returnInfo){
            this.$message.error(res.returnInfo)
          }else{
            this.tableData=res.data.message;
          }
        }
      )
      }
    },


     /**
		 * 网络请求
		 */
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

   fstz(){
    if(this.hkfzr.length==0){
      this.$message.error("请选择要发送通知的合同") ;
      retrun ;
    }

    let dataObj={
        className:"Hklsqr",
        methodName:"lsqrss",
        params:[
         {
            argType:'java.lang.String',
            argValue:JSON.stringify(this.hkfzr)
          },
          {
            argType:'java.lang.String',
            argValue:this.lsid
          },
          {
            argType:'java.lang.String',
            argValue:this.sfdf
          },
          {
            argType:'java.lang.String',
            argValue:this.sjgsmc+""
          }
        ],
      }

      this.getAxios(
       "https://ap1.apis.cloudcc.cn/api/openCall/common",
        dataObj,
        (res)=>{
          if(res.returnInfo){
            this.$message.error(res.returnInfo)
          }else{
            var zt=res.data.zt;
            if(zt=="false"){
              this.$message.error(res.data.message)
            }else{
              this.$message.success(res.data.message)
              window.location.href="/#/commonObjects/detail/"+this.lsid+"/DETAIL"
              window.parent.location.reload();
            }
          }
        }
      )
   },

   hqkh(){
    let dataObj={
        className:"Hklsqr",
        methodName:"hqkhxx",
        params:[
        {
            argType:'java.lang.String',
            argValue:this.sjgsmc
          }
        ],
      }

      this.getAxios(
       "https://ap1.apis.cloudcc.cn/api/openCall/common",
        dataObj,
        (res)=>{
          if(res.returnInfo){
            this.$message.error(res.returnInfo)
          }else{
            var restaurants=res.data.message;
            console.log(restaurants);
             var results = queryString ? restaurants.filter(this.createFilter(queryString)) : restaurants;
            // 调用 callback 返回建议列表的数据
             cb(results)
          }
        }
      )
   },

    querySearch(queryString, cb) {
      let dataObj={
        className:"Hklsqr",
        methodName:"hqkhxx",
        params:[
        {
            argType:'java.lang.String',
            argValue:this.sjgsmc
          }
        ],
      }

      this.getAxios(
       "https://ap1.apis.cloudcc.cn/api/openCall/common",
        dataObj,
        (res)=>{
          if(res.returnInfo){
            this.$message.error(res.returnInfo)
          }else{
           this.restaurants=res.data.message;
            var restaurants=this.restaurants;
            console.log(restaurants);
             var results = queryString ? restaurants.filter(this.createFilter(queryString)) : restaurants;
            // 调用 callback 返回建议列表的数据
             cb(results)
          }
        }
      )
      },

    createFilter(queryString) {
        return (restaurant) => {
        return (restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0);
        };
      },
    handleSelect(item){
       this.sjgsmc=item.value;
       this.hqhtxxs();
    },
    handleSelectionChange(val){
     const res = new Map();
     var valcc= val.filter((arr) => !res.has(arr.hkzrrgh) && res.set(arr.hkzrrgh, 1));
     this.hkfzr=valcc;
     console.log(valcc);
     console.log(this.hkfzr);
    },
      gb(){
        this.$nextTick(function(){
        // 方案一： 模拟点击弹窗右上角关闭按钮
        // let closeBtn = document.querySelector(".el-dialog__header button.el-dialog__headerbtn i.el-dialog__close");
        // console.log(closeBtn);
        // var event = new MouseEvent('click', {
        //   'view': window,
        //   'bubbles': true,
        //   'cancelable': true
        // });
        // closeBtn.dispatchEvent(event);

        // 方案二： 通过DOM查找隐藏弹窗和遮罩
        let dialogDiv = document.querySelector("div.el-dialog[aria-label='相关合同']");  // aria-label的值是自己配置的弹窗标题
        dialogDiv.style.display = 'none';
        console.log(dialogDiv);
        let dialogModal = document.querySelector("div.v-modal");
        dialogModal.style.display = 'none';
        console.log(dialogModal);
        let dialogWrapper = dialogDiv.parentElement;
        dialogWrapper.style.display = 'none';
        console.log(dialogWrapper);
        dialogWrapper.remove();  // 从DOM树中移除元素
      })
      this.$emit('closeRendererDialogCallback');
  },
  },
 };


</script>
<style >
.cloudccButton {
  height: 100%;
  width: 100%;
  padding: 0px !important;
}
.cloudccButton .el-button {
  height: 100%;
  width: 100%;
  padding: 0px !important;
}

.name {
      text-overflow: ellipsis;
      overflow: hidden; 
    }

.addr {
  font-size: 12px;
  color: #b4b4b4;
    }
</style>
