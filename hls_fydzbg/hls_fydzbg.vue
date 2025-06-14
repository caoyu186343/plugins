<template>
    <div class="fydz" v-loading="fydz.loading">
        <el-card>
            <div style="font-weight: bold;" slot="header">当前有效发运地址</div>
            <el-table :data="fydz.list"
                      stripe
                      border
                      height="30vh"
                      :size="fydz.size.table"
            >
                <el-table-column type="index"
                                 label="序号"
                                 width="55"
                                 align="center"
                ></el-table-column>
                <el-table-column v-for="(header,index) in fydz.headers"
                                 :key="index"
                                 :label="header.label"
                                 :prop="header.field"
                                 align="center"
                ></el-table-column>
            </el-table>
        </el-card>
        <el-card>
            <div style="font-weight: bold;" slot="header">变更地址</div>
            <data-editor :help="false" :data="fydz.data" :orders="fydz.orders" :items="fydz.items" :upload="getUploadParams">
                <div slot="footer" style="text-align: right;padding:1em;">
                    <el-button :size="fydz.size.button" @click="doCancel">取消</el-button>
                    <el-button type="primary" :size="fydz.size.button" @click="doApproval">提交审批</el-button>
                    <el-button type="danger" v-if="isLocal" :size="fydz.size.button" @click="loadTest">刷新</el-button>
                </div>
            </data-editor>
        </el-card>
        <slot :data="fydz"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import dataEditor from "../../plugin/common/dataEditor";

    export default {
        name: "fydz",
        components: {
            dataEditor,
        },
        props: {
            elePropObj: {
                type: Object,
                default: () => ({
                    dialogTitle:"发运地址变更",
                    username: "lijun1@cloudcc.com",
                    password: "cloudcc2022"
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
                    log() {},
                    error() {},
                    table() {}
                },
                isLocal:false,
                fydz: {
                    loading: false,
                    size: {
                        input: "small",
                        table: "small",
                        button: "small"
                    },
                    base: {},
                    user: {id: "0052022C312B2C9XDI7v"},
                    list:[],
                    headers:[
                        {
                            field:"name",
                            label:"发运地址",
                        },
                        {
                            field:"shr",
                            label:"收货人",
                        },
                        {
                            field:"lxdh",
                            label:"联系电话",
                        },
                        {
                            field:"lxyx",
                            label:"联系邮箱",
                        },
                    ],
                    data:{
                        name:"",
                        shr:"",
                        lxdh:"",
                        lxyx:"",
                        bgyy:"",
                        fj:"",
                        sfygz:"",
                        xmxx:"",
                        isyx:"0",
                        CCObjectAPI:"fydzcx",
                        yjshr:"",
                        ejshr:"",
                        sjshr:"",
                    },
                    orders:["name","shr","lxdh","lxyx","bgyy","fj","sfygz"],
                    items:{
                        name:{
                            label:"发运地址",
                            type:"text",
                            required:true,
                            placeholder:"请输入发运地址",
                            span:9,
                        },
                        shr:{
                            label:"收货人",
                            type:"text",
                            required:true,
                            placeholder:"请输入收货人",
                            span:5,
                        },
                        lxdh:{
                            label:"联系电话",
                            type:"text",
                            required:true,
                            placeholder:"请输入联系电话",
                            span:5,
                        },
                        lxyx:{
                            label:"联系邮箱",
                            type:"text",
                            required:false,
                            placeholder:"请输入联系邮箱",
                            span:5,
                        },
                        bgyy:{
                            label:"变更原因",
                            type:"textarea",
                            required:true,
                            placeholder:"请输入变更原因",
                        },
                        fj:{
                            label:"附件",
                            type:"file",
                            required:true,
                            placeholder:"请选择附件",
                            button:{
                                text:"选择附件",
                                type:"success",
                            },
                            multiple: true,
                        },
                        sfygz:{
                            label:"是否有公章",
                            type:"select",
                            required:true,
                            options:["是","否",],
                            placeholder:"请选择是否有公章",
                        },
                    },
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "fydzbg-component",
                    // 按钮
                    compName: "发运地址变更",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "发运地址变更",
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
                    dialogTitle:"发运地址变更",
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
                    dialogTitle:{
                        lable:"弹窗标题",
                        type:"input",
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
                    this.fydz.base = fco.open().select().from("xmxx").where(`id='${detailId}'`).one();
                }
                let userId = fus.getUserId();
                if (userId) {
                    this.fydz.user = {id:userId};
                }
                this.isLocal=fus.isLocal();
                this.testLog();
                this.loadBaseData();
            },
            mountedInit() {
                this.console.log("今天是", fus.dateFormat('yyyy年MM月dd日', new Date()));
            },
            loadTest(){
                if(fus.isLocal()){
                    this.fydz.base=fco.open().select().from("xmxx").where(`id='a01202381B17D0A50SBz'`).one();
                    this.loadBaseData();
                }
            },
            loadBaseData() {
                console.log("当前组件：hls_fydzbg.vue");
                let open=fco.open();
                let xmxx=this.fydz.base;
                let list=open.select().from("fydzcx").where(`is_deleted=0 and isyx=1 and xmxx='${xmxx.id}'`).list();
                this.fydz.list=list;
                let data=this.fydz.data;
                data.yjshr=xmxx.xmjlfyshr||"";
                data.ejshr=xmxx.gcbjl||"";
                data.sjshr=xmxx.xmfyzsr||"";
            },
            doApproval(){
                let msg=this.validate();
                if(msg!=""){
                    this.warnMsg(msg);
                    return false;
                }
                let user=this.getBaseObject();
                let xmid=this.fydz.base.id;
                let data={...user,...this.fydz.data,xmxx:xmid};
                let flag=fco.open().insert("fydzcx").value(data).execute();
                if(flag){
                    flag=fco.open().approval().recordId(data.id).fprId().submit();
                    if(flag){
                        this.successMsg("提交审批成功！");
                        this.doCancel();
                    }else{
                        fco.msg(this.errorMsg);
                    }
                }else{
                    fco.msg(this.errorMsg);
                }
            },
            validate(){
                let items=this.fydz.items;
                let data=this.fydz.data;
                for(let f in items){
                    if(items[f].required){
                        let value=data[f];
                        if(!value){
                            return items[f].placeholder;
                        }
                    }
                }
                return "";
            },
            doCancel(){
                fus.closeDialog(this.elePropObj.dialogTitle);
            },
            getUploadParams(){
                return fco.getOpenParams();
            },
            testLog() {
                if (fus.isLocal()) {
                    this.console = console;
                }
            },
            getBaseObject(type = "insert") {
                let userId = this.fydz.user.id;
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
    .fydz {
        height: 100%;
        width: 100%;
        padding: 0px !important;
        margin: auto;
    }
    .fydz *{
        box-sizing: border-box;
    }
</style>
