<template>
    <div class="hlsData">
        <div style="height:10vh;text-align: center;" v-if="hlsData.loading.state">
            <i  class="el-icon-loading"></i>
            <el-link :underline="false" :type="primary">{{hlsData.loading.text}}</el-link>
        </div>
        <slot :data="hlsData"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";

    export default {
        name: "hlsData",
        components: {},
        props: {
            elePropObj: {
                type: Object,
                default: () => ({
                    dialogTitle: "通用数据导出excel",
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
                    exportConfig:`function exportConfig(config) {
                    //self即this,本组件的vue实例
                    let self=config.v;
                    //详情页面id
                    let detailId=config.detailId;
                    //SQL查询
                    let data=config.cqlQuery('select * from dataOption order by dtype,dorder limit 10');
                    //导出excel工作簿
                    config.sheets=[
                        {
                            name:"员工数据示例",
                            columns:[
                                {
                                    header:"类型",
                                    key:"dtype"
                                },
                                {
                                    header:"描述",
                                    key:"dlabel"
                                },
                                {
                                    header:"值",
                                    key:"dvalue"
                                },
                                {
                                    header:"顺序",
                                    key:"dorder"
                                },
                            ],
                            data,
                        }
                    ];
                    //导出文件名
                    config.fileName="导出数据" + _utils_fengerUtils__WEBPACK_IMPORTED_MODULE_2__["a"].dateFormat("yyyy年MM月dd日", new Date);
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
                hlsData: {
                    loading: {
                        state:true,
                        text:"正在导出数据...",
                    },
                    size: {
                        input: "small",
                        table: "small",
                        button: "small"
                    },
                    base: {},
                    user: {id: "0052022C312B2C9XDI7v"},
                    fileName:"数据导出",
                    sheets:[],
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "export_excel-component",
                    // 按钮
                    compName: "通用数据导出excel",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "通用数据导出excel",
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
                    dialogTitle: "导出excel",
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
                    dialogTitle: {
                        lable: "弹窗标题",
                        type: "input",
                    },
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
                    exportConfig:`function exportConfig(config) {
                    //self即this,本组件的vue实例
                    let self=config.v;
                    //详情页面id
                    let detailId=config.detailId;
                    //SQL查询
                    let data=config.cqlQuery('select * from dataOption order by dtype,dorder limit 10');
                    //导出excel工作簿
                    config.sheets=[
                        {
                            name:"员工数据示例",
                            columns:[
                                {
                                    header:"类型",
                                    key:"dtype"
                                },
                                {
                                    header:"描述",
                                    key:"dlabel"
                                },
                                {
                                    header:"值",
                                    key:"dvalue"
                                },
                                {
                                    header:"顺序",
                                    key:"dorder"
                                },
                            ],
                            data,
                        }
                    ];
                    //导出文件名
                    config.fileName="导出数据" + config.fus.dateFormat('yyyy年MM月dd日', new Date());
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
                    exportConfig:{
                        lable: "配置导出参数",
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
                    this.hlsData.base.id = detailId;
                }
                let userId = fus.getUserId();
                if (userId) {
                    this.hlsData.user.id = userId;
                }
                this.testLog();
            },
            mountedInit() {
                console.warn("今天是", fus.dateFormat('yyyy年MM月dd日', new Date()));
                console.warn("当前组件：hls_exportExcel.vue");
                this.exportExcel();
            },
            doCancel() {
                fus.closeDialog(this.elePropObj.dialogTitle);
            },
            uploadParams() {
                return fco.getUploadParams();
            },
            testLog() {
                if (fus.isLocal()) {
                    this.console = console;
                    window.fengerVue = this;
                }
            },
            getBaseObject(type = "insert") {
                let userId = this.hlsData.user.id;
                if (type == "update") {
                    return {lastModified: userId};
                }
                return {ownerid: userId, createbyid: userId, lastModified: userId};
            },
            exportExcel(){
                this.hlsData.loading.state=true;
                let exportConfig = eval("(false || " + this.eleEventObj.exportConfig + ")");
                let config={
                    v:this,
                    fus:fus,
                    detailId:fus.getDetailId(),
                    cqlQuery(sql){
                        return fco.open().select().from("exphlsdata").sql(sql);
                    },
                    fileName:"导出数据",
                    sheets:[],
                    warn(s){
                        throw s;
                    },
                };
                exportConfig(config);
                if(config.sheets.length>0){
                    fus.excel2.exp(config);
                    this.hlsData.loading.state=false;
                    fus.closeDialog(this.elePropObj.dialogTitle);
                }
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
    .hlsData {
        height: 100%;
        width: 100%;
        padding: 5px !important;
        margin: auto;
    }

    .hlsData .el-input__inner[type="number"], [aria-label] [type="number"] {
        padding-right: 0px;
    }

    .hlsData hlsData-right {
        padding: 1em;
        text-align: right;
    }
</style>
