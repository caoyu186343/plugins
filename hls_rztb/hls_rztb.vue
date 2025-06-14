<template>
  <!--列表页日志填报-->
  <div class="outer-wrap">
    <div style="height:18px;padding-bottom:5px;">
          <span style=""><font color="">作业名称：{{zymc}}</font></span>&nbsp;&nbsp;
          <span style=""><font color="">作业占比：{{zyzb}}</font></span>&nbsp;&nbsp;
          <span style=""><font color="">剩余比例：{{sygzbl}}</font></span>&nbsp;&nbsp;
    </div>
    <div style="height:18px">
          <span style=""><font color="">作业标准人工工日：{{zybzrggr}}</font></span>&nbsp;&nbsp;
          <span style=""><font color="">累计已填报作业工日：{{ljytbgzr}}</font></span>&nbsp;&nbsp;
          <span style=""><font color="">剩余作业工作日：{{sywtbgzr}}</font></span>&nbsp;&nbsp;
    </div>
    <hr  color="#cccccc" width="620px" align="left"/>
    <div style="height:10px">
    <span style="color :red">{{cwts}}</span><span style="color :red">{{cwts2}}</span><span style="color :red">{{cwts3}}</span>
    </div>
    <div class="log-body">
      <el-form :inline="true" :model="formData">
        <div class="log-detail-wrap">


          <el-row :gutter="0">
              <el-col :span="11">
                <el-form-item label="合同号">
                    <el-select :size="inputSize" style="" v-model="htbh" @change="loadxmht()" placeholder="请选择">
                      <el-option
                        v-for="item in htbhoptions"
                        :key="item.name"
                        :label="item.name"
                        :value="item.name">
                      </el-option>
                    </el-select>  
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="产品线">
                    <el-select :size="inputSize" style="" v-model="cpxs" @change="bgcpxz()" placeholder="请选择">
                      <el-option
                        v-for="item in options"
                        :key="item.cpxid"
                        :label="item.cpxname"
                        :value="item.cpxid">
                      </el-option>
                    </el-select>  
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="0">
              <el-col :span="11">
                <el-form-item  label="填报日历天" >
                  <el-input :size="inputSize" style="width: 80px"  @blur="yzrlt" v-model="tbrlt"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item  label="填报工作比例(%)" style="white-space: nowrap;">
                  <el-input :size="inputSize" style="width: 80px" @blur="yzgzbl" placeholder="不用加%" v-model="tbbl"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
              
            <el-row>
              <el-col :span="24">
                <el-form-item  label=" 工作内容">
                  <el-input :size="inputSize" v-model="tbnr" @blur="gznryz()"  style="width:550px; " type="textarea" :rows="3"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8" :offset="10">
                <el-form-item>
                  <el-button type="primary" :disabled="isDisable"  @click="bc()">保存</el-button>
                  <!-- <el-button type="primary" @click="gb()">关闭</el-button> -->
                </el-form-item>
              </el-col>
            </el-row>
          </div>
      </el-form>
    </div>
  </div>
</template >
<style lang="sass">
  .outer-wrap 
    width: 650px
    margin: 0 auto
    box-sizing: border-box
    padding: 0 10px
    .log-body
      height: 300px
      margin-top: 20px
    
</style>
<script>
import axios from "../../utils/http";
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
      inputSize: 'medium',  // medium、small 和 mini
      fullscreenLoading: false,
      componentInfo: {
        component: "rztb-list",
        // 按钮
        compName: "列表页日志填报",
        icon: "#icon-anniu",
        sort: 1,
        compDesc: "列表页日志填报",
        /* 组件分类：
         * private：私有组件（自己组织可见）
         * beta：组件测试版本
         */
        category: "private", // public  private
        version: "0.0.1",
      },
      style: {
        unit: "px",
        width: 600,
        height: 300,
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
        myname:"日志填报列表",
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
        myname:{
          label:"我的名字",
          type:"input",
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
      shortcuts:[],
      tbrlt:'',
      tbbl:'',
      cpxs:'',
      csxcc:'',
      tbnr:'',
      bs:[],
      options: [],
      htbhoptions:[],
      htbh:'',
      zyid:'空',
      cwts:'',
      cwts2:'',
      cwts3:'',
      formDate:{
      },
      zybzrggr:'',
      ljytbgzr:'',
      sywtbgzr:'',
      zymc:'',
      zyzb:'',
      sygzbl:'',
      isDisable:false,
        url:"https://ap1.apis.cloudcc.cn/api/openCall/common"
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
    this.url=window.$CCDK.CCConfig.getSvc()['ccex-apitsf']+"/api/openCall/common";
  },
  mounted() {
   //this.zyid= this.getParameter("id");
   this.testGetIds();
    this.queryXmZtByZyid();
    // this.cpx();
    this.loadhtbh();
     this.gzr();
     this.bytb();
  },
  destroyed() {
    let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");

    
    myDestroyed(this);
  },
  methods: {

    testGetIds() {
      console.log(localStorage.getItem('customPageDialogParams'))
      let idsKey = JSON.parse(localStorage.getItem('customPageDialogParams')).idsKey;
      console.log('idsKey: ' + idsKey);
      this.zyid = localStorage.getItem(idsKey);
      if(this.zyid.indexOf(",") != -1){
       
        this.$message.warning('只能选择一条作业填报！');
        this.gb();
      }


      console.log('idsKey: ' + idsKey);
      this.zyid = localStorage.getItem(idsKey);
      
    },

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
    
   

   
    addDetail(){
      this.pastList.push({tbgs:"",ytbgzbl:"",gznr:"",tbrq:""});
    },
    removeDetail(idx){
      this.pastList.splice(idx,1);
    },
    getParameter(parameter) {
      console.log(parameter);
           var query = decodeURI(decodeURI(window.location.search.substring(1)));
           console.log(query);
           var vars = query.split("&");
           for (var i=0;i<vars.length;i++) {
                  var pair = vars[i].split("=");
             if(pair[0] == parameter){return pair[1];}
            }
          return("未登录");
		},
queryXmZtByZyid() {
      let datasObj = {
			className: 'XmxxZthq',
			methodName: 'queryXmZtByZyid',
			params: [
        {
          argType:'java.lang.String',
					argValue: this.zyid,
        },
        ],
			}
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {

            if(res.data.message != undefined && res.data.message != "" ){
              this.$message.warning(res.data.message+"");
              this.gb();
            }

            console.log(res.data.message);
					}
				}
     )
    
		},


    gzr() {
      let datasObj = {
			className: 'LogApprovaler',
			methodName: 'gzrs',
			params: [
        {
          argType:'java.lang.String',
					argValue: this.zyid,
        },
        ],
			}
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {
           if(res.data.message=='200'){
            this.zybzrggr=0;
            this.ljytbgzr=0;
            this.sywtbgzr=0;
            this.zymc='';
            this.zyzb=0;
            this.sygzbl=0;
           }else{
            this.zybzrggr=res.data.message.bzrlt;
            this.ljytbgzr=res.data.message.ytbrlt;
            this.sywtbgzr=res.data.message.syrlt;
            this.zymc=res.data.message.zymc;
            this.zyzb=res.data.message.zyzb;
            this.sygzbl=res.data.message.sygzbl;
           }
					}
				}
     )
		},
    cpx() {
      let datasObj = {
			className: 'LogApprovaler',
			methodName: 'jzcpx',
			params: [
        {
          argType:'java.lang.String',
					argValue: this.zyid,
        },
        {
          argType:'java.lang.String',
					argValue: this.htbh,
        },
        ],
			}
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {
            this.options= res.data.message
           if(this.options.length>0){
            this.cpxs=this.options[0].cpxname
            this.cpxcc=this.options[0].cpxid
            this.loadsygzbl();
            
           }
						
            console.log(this.pastList);
					}
				}
     )
    
		},
    loadhtbh() {
      let datasObj = {
			className: 'LogApprovaler',
			methodName: 'jzhtbh',
			params: [
        {
          argType:'java.lang.String',
					argValue: this.zyid,
        },
        ],
			}
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {
						this.htbhoptions= res.data.message
            console.log("111111111111"+this.htbhoptions);
            // debugger;
           if(this.htbhoptions.length>0){
            this.htbh=this.htbhoptions[0]["name"];
            this.cpx();
           }
            
					}
				}
     )
    
		},loadsygzbl() {
      let datasObj = {
			className: 'LogApprovaler',
			methodName: 'queryYtbzb',
			params: [
        {
          argType:'java.lang.String',
					argValue: this.zyid,
        },
        {
          argType:'java.lang.String',
					argValue: this.cpxcc,
        },
        {
          argType:'java.lang.String',
					argValue: this.htbh,
        },
        ],
			}
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {
						this.sygzbl = res.data;
            // console.log(this.pastList);
					}
				}
     )
    
		},

    bytb() {
    let datasObj = {
    className: 'LogApprovaler',
    methodName: 'bytb',
    params: [
    {
        argType:'java.lang.String',
        argValue:this.zyid,
      },
      {
        argType:'java.lang.String',
        argValue:this.tbrlt,
      },
      {
        argType:'java.lang.String',
        argValue:this.cpxcc,
      },
      ],
    }
    this.getAxios(
      this.url,
      datasObj,
      (res) => {
        if (res.returnInfo) {
          this.$message.error(res.returnInfo)
        } else {
          this.bs= res.data.message
              if(this.bs.length>0){
                  this.message=this.bs[0].message
                  this.tbts=this.bs[0].tbts
             
          }
        }
      }
   )
  
  },
    loadxmht(){
        
        this.cpx();
        this.loadsygzbl();

      },
    bgcpxz(){
        this.cpxcc=this.cpxs;
        this.loadsygzbl();
      },
   //验证填报日历
   yzrlt() {
    let day=new Date().getDate();
    if(this.tbrlt>7||this.tbrlt==0){
      this.cwts="填报日历天:最小不能小于0，最大不能大于7"+"、";
     
    }else if((day-((this.tbts-0)+(this.tbrlt-0))<0)&&(this.tbrlt>this.sywtbgzr)){
      this.cwts="填报的工作日大于剩余作业工作日！本月报工超过当前天数"+"、本月已报工："+this.tbts;
      }else{
        if((day-((this.tbts-0)+(this.tbrlt-0))<0)){
      this.cwts="填报日历天:不能超过当前日期至当月1日的总日历天数"+"、本月已报工："+this.tbts;
        }
        if(this.tbrlt>this.sywtbgzr){
          alert("填报的工作日大于剩余作业工作日!此消息只是提示并不影响报工");
        }
        
      
      
    let datasObj = {
    className:'LogApprovaler',
    methodName:'validationdays',
    params: [
      {
        argType:'java.lang.String',
        argValue:this.zyid,
      },
      {
        argType:'java.lang.String',
        argValue:this.tbrlt,
      },
      {
        argType:'java.lang.String',
        argValue:this.cpxcc,
      },

      ],
    }
    
    this.getAxios(
      this.url,
      datasObj,
      (res) => {
        if (res.returnInfo) {
          this.$message.error(res.returnInfo)
        } else {
          let a= res.data.message;
          if(a!=200){
             this.cwts=a+"、";
          }else{
            this.cwts="";
          }
        }
      }
   )
  }
},



    
//验证填报工作比例
yzgzbl() {
      let datasObj = {
			className: 'LogApprovaler',
			methodName: 'proportion',
			params: [
        {
          argType:'java.lang.String',
					argValue:this.zyid,
        },
        {
          argType:'java.lang.String',
					argValue:this.tbbl,
        },
        {
          argType:'java.lang.String',
					argValue:this.cpxcc,
        },
        {
          argType:'java.lang.String',
          argValue: this.htbh,
        },
        ],
			}
      
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {
						let bs= res.data.message
            if(bs!=200){
              this.cwts2=bs+"、";
            }else{
              this.cwts2="";
            }
					}
				}
     )
		},

//工作内容验证
gznryz(){
  if(this.tbnr.length<10){
   this.cwts3="填报工作内容不能少于10个字";
  }else{
    this.cwts3="";
  }
},

//保存
bc() {
  if(this.cwts2!=''||this.cwts3!=''||this.cwts!=''||this.tbbl==''||this.tbnr==''||this.tbrlt==''){
    alert("您的填报有误");
  }else{
  this.isDisable = true;
  this.formDate={"cpxid":this.cpxcc,"tbrlt":this.tbrlt,"tbgzbl":this.tbbl,"tbgznr":this.tbnr,"ly":"pc端"}
      let datasObj = {
			className: 'LogApprovaler',
			methodName: 'bctj',
			params: [
        {
          argType:'java.lang.String',
					argValue:this.zyid
        },
        {
          argType:'java.lang.String',
					argValue:JSON.stringify(this.formDate),
        },
      
        ],
			}
      
			this.getAxios(
				this.url,
				datasObj,
				(res) => {
					if (res.returnInfo) {
						this.$message.error(res.returnInfo)
					} else {
						let b= res.data.message
            if(b!=200){
              alert(b);
            }else{
              this.tbnr='';
              this.tbbl='';
              this.tbrlt='';
              this.$message.success('填报成功!');
              this.gb();
            }
            
					}
				}
     )
      }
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
        let dialogDiv = document.querySelector("div.el-dialog[aria-label='日志填报']");  // aria-label的值是自己配置的弹窗标题
        dialogDiv.style.display = 'none';
        console.log(dialogDiv);
        let dialogModal = document.querySelector("div.v-modal");
        dialogModal.style.display = 'none';
        console.log(dialogModal);
        let dialogWrapper = dialogDiv.parentElement;
        dialogWrapper.style.display = 'none';
        console.log(dialogWrapper);
        dialogWrapper.remove();  // 从DOM树中移除元素
      });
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
</style>
