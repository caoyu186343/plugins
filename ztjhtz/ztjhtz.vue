<template>
    <div class="ztjhtzcom" v-loading="loading">
        <div v-if="msg.length>0" style="text-align: center;color:#f78989;font-size:1.5em;">
            <i class="el-icon-warning" style="letter-spacing: 5px;">&nbsp;{{msg}}</i>
        </div>
        <table v-else>
            <tr>
                <td class="ztlabel">项目启动<span class="req">*</span></td>
                <td class="ztdata">
                    <el-date-picker
                            v-model="xmqd"
                            type="date"
                            size="small"
                            value-format="yyyy-MM-dd"
                            placeholder="选择计划结束日期">
                    </el-date-picker>
                </td>
            </tr>
            <tr>
                <td class="ztlabel">项目出厂<span class="req">*</span></td>
                <td class="ztdata">
                    <el-date-picker
                            v-model="xmcc"
                            type="date"
                            size="small"
                            value-format="yyyy-MM-dd"
                            placeholder="选择计划结束日期">
                    </el-date-picker>
                </td>
            </tr>
            <tr>
                <td colspan="2">
                    <el-button type="primary"
                               size="small"
                               @click="doSave"
                    >保存</el-button>
                    <el-button type="info"
                               size="small"
                               @click="doCancel"
                    >取消</el-button>
                </td>
            </tr>
        </table>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import {fccservice as fcs} from "../../utils/fccservice";

    export default {
        name: "ztjhtz252",
        components: {},
        props: {
            elePropObj: {
                type: Object,
                default: () => ({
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
                showLog: false,
                xmid:"",
                xmqd:"",
                xmcc:"",
                msg:"",
                loading:false,
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "ztjhtz-component252",
                    // 按钮
                    compName: "项目作业整体计划调整252",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "整体计划调整按钮弹窗使用",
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
                    this.myconsole().log(newObj, oldObj);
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
            fcs.init({username:this.elePropObj.username,password:this.elePropObj.password});
            this.checkXmxx();
        },
        mounted() {
            if (this.$Components.get("editMode") == "edit") {
                // 编辑模式不触发
                return;
            }
            let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
            myMounted(this);
            console.log("当前组件：ztjhtz.vue");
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
            checkXmxx(){
                let id=fus.getDetailId();
                this.xmid=id;
                let xmxx=fcs.cqueryOne("xmxx",`id='${id}'`);
                if(xmxx.xmccrq){
                   this.msg="当前项目已初始化！";
                }
            },
            doSave(){
                let id=this.xmid;
                if(id!=""){
                    if(this.xmqd==""){
                        this.$message.warning("请选择项目启动计划结束日期");
                        return false;
                    }
                    if(this.xmcc==""){
                        this.$message.warning("请选择项目出厂计划结束日期");
                        return false;
                    }
                    let oldJhjs={"项目启动":"","项目出厂":""};
                    let oldJhks={"项目启动":""};
                    let jhjs={"项目启动":this.xmqd,"项目出厂":this.xmcc};
                    let jhks={"项目启动":this.xmqd};
                    let xmzyList=fcs.cqlQuery("xmzy",`select id,lcb,jhjs,jhkssj from xmzy where lcb in ('项目启动','项目出厂') and xm='${id}'`);
                    for(let item of xmzyList){
                        oldJhjs[item.lcb]=item.jhjs;
                        oldJhks[item.lcb]=item.jhkssj;
                        item.jhjs=jhjs[item.lcb];
                        if(jhks[item.lcb]){
                            item.jhkssj=jhks[item.lcb];
                        }
                    }
                    this.loading=true;
                    let result=fcs.updateLt("xmzy",xmzyList);
                    if(result.result){
                        let rollback=(msg)=>{
                            for(let item of xmzyList){
                                item.jhjs=oldJhjs[item.lcb];
                                if(oldJhks[item.lcb]){
                                    item.jhkssj=oldJhks[item.lcb];
                                }
                            }
                            let result=fcs.updateLt("xmzy",xmzyList);
                            if(result.result){
                                this.$message.error(`执行失败：${msg}！`);
                                this.loading=false;
                            }
                        };
                        let calcRes=this.syncCalcJhsj();
                        let errMsg="";
                        if(calcRes.result){
                            let data=calcRes.data;
                            if(data.flag){
                                this.$message.success("整体计划调整成功");
                                fus.refreshList();
                                this.doCancel();
                            }else{
                                errMsg=data.msg;
                            }
                        }else{
                            errMsg=calcRes.returnInfo;
                        }
                        if(errMsg!=""){
                            rollback(errMsg);
                        }
                    }else{
                        this.$message.error("整体计划调整失败");
                        this.loading=false;
                    }
                }
            },
            syncCalcJhsj(){
                let xmxx = fcs.cqlQuery("xmxx",`select prcsrqrfs from xmxx where is_deleted = 0 and id = '${this.xmid}'`);
              if(xmxx.length > 0){
                var ussrqrfs = xmxx[0].prcsrqrfs;
                if(ussrqrfs == 'PPM' || ussrqrfs == 'SPM'){
                  let returnInfo = fcs.cqlQuery("xmxx",`update xmxx set PLFAZ = '${this.xmqd}' ,PLSEZ = '${this.xmcc}' where id = '${this.xmid}'`);
                  console.log(returnInfo);
                }
              }
                let xmzy={xm:this.xmid};
                let json=JSON.stringify(xmzy);
                return fcs.openCall('XmzyUtils','calcJhsj',[json]);
            },
            doCancel(){
                fus.closeDialog("整体计划调整");
            },
            hideClose(){
                /*try{
                    let com=document.querySelector('[aria-label="整体计划调整"]');
                    com.querySelector('button[aria-label="Close"]').style.display="none";
                }catch(e){
                    console.log(e);
                }*/
            },
            myconsole() {
                if (this.showLog) {
                    return console;
                }
                return {
                    log: () => {
                    }
                };
            }
            //自定义方法结束
        }
    };
</script>
<style>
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
    .ztjhtzcom td{
        padding:5px;
        border: none;
    }
    .ztjhtzcom td[colspan="2"]{
        text-align: center;
    }
    .ztlabel{
        width: 40%;
        text-align: right;
    }
    .ztdata{
        text-align: left;
    }
    .req{
        margin-left: 0.5em;
        color: #ff0000;
    }
</style>
