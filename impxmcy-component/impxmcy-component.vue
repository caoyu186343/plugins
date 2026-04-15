<template>
    <div class="xmcy" v-loading="xmcy.loading">
        <el-row :gutter="30">
            <el-col class="xmcy-item">
                <el-link type="primary"
                           :size="xmcy.size.button"
                           @click="downTemp"
                >下载项目成员导入模板</el-link>
            </el-col>
            <el-col class="xmcy-item">
                <el-link :underline="false" type="primary">{{xmcy.fileName}}</el-link>
                <el-link :underline="false" type="warning">...{{xmcy.percent.text}}</el-link>
                <el-progress :percentage="xmcy.percent.value"></el-progress>
            </el-col>
            <el-col class="xmcy-item">
                <el-link :underline="false" type="danger">{{xmcy.error}}</el-link>
            </el-col>
            <el-col :span="12" class="xmcy-item xmcy-text-right">
                <el-upload
                        ref="fexcel"
                        :auto-upload="false"
                        accept=".xls,.xlsx"
                        :on-change="changeExcel"
                        :show-file-list="false"
                        action="#"
                        style="margin-bottom: 1em;"
                >
                    <el-button type="warning"
                               :size="xmcy.size.button"
                               :loading="xmcy.loading"
                    >选择文件</el-button>
                </el-upload>
            </el-col>
            <el-col :span="12" class="xmcy-item">
                <el-button type="success"
                           :size="xmcy.size.button"
                           :disabled="xmcy.percent.value<100"
                           :loading="xmcy.loading"
                           @click="doSave"
                >提交数据</el-button>
            </el-col>
        </el-row>

    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";

    export default {
        name: "xmcy",
        components: {
        },
        props: {
            parent:[Object,Array],
            user:Object,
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
                //自定义data开始
                console: {
                    log() {
                    },
                    error() {
                    },
                    table() {
                    }
                },
                xmcy: {
                    loading: false,
                    size: {
                        input: "small",
                        table: "small",
                        button: "small"
                    },
                    fileName:"",
                    error:"",
                    headers:[
                        {
                            label:"ID",
                            field:"id",
                        },
                        {
                            label:"成员",
                            field:"cyxm",
                        },
                        {
                            label:"工号",
                            field:"gh",
                            required:true,
                        },
                        {
                            label:"邮箱",
                            field:"yx",
                        },
                        {
                            label:"部门名称",
                            field:"bmmc",
                        },
                        {
                            label:"入项日期",
                            field:"rxrq",
                        },
                        {
                            label:"离项日期",
                            field:"lxrq",
                        },
                        {
                            label:"分配状态",
                            field:"fpzt",
                            required:true,
                        },
                    ],
                    list:[],
                    data:{
                        insert:{
                            list:[],
                            base:{},
                        },
                        update:{
                            list:[],
                            base:{},
                        },
                    },
                    percent:{
                        value:0,
                        text:"请选择文件",
                    },
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "impxmcy-component",
                    // 按钮
                    compName: "项目成员导入导出",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "项目成员导入导出",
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
                fco.init({username: "lijun1@cloudcc.com", password: "cloudcc2022"});
                let detailId = fus.getDetailId();
                if (detailId) {
                    this.parent={id:detailId};
                }
                let userId = fus.getUserId();
                if (userId) {
                    this.user={id:userId};
                }
                if(this.isLocal()){
                    this.console=console;
                }
                window.fco=fco;
            },
            mountedInit() {
                this.console.log("现在时间", fus.dateFormat('yyyy年MM月dd日 HH时mm分ss秒', new Date()));
            },
            isLocal(){
                return location.hostname=="localhost";
            },
            checkExcel(file){
                let types=["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-excel"];
                let isExcel=false;
                for(let type of types){
                    if(type==file.raw.type){
                        isExcel=true;
                        break;
                    }
                }
                if(!isExcel){
                    return "选择的文件不是EXCEL！";
                }
                return null;
            },
            downTemp(){
                let headers=this.xmcy.headers;
                let xmid=this.parent.id;
                let list=fco.open().select("*").from("xmcy").where(`xm='${xmid}'`).list();
                fus.excel("项目成员导入模板").headers(headers).data(list).exp(0);
            },
            changeExcel(file){
                this.console.log("changeFile",file);
                this.xmcy.fileName=file.name;
                let msg=this.checkExcel(file);
                if(msg){
                    this.warnMsg(msg);
                    return false;
                }
                let xmcy=this.xmcy;
                xmcy.loading=true;
                let headers=xmcy.headers;
                let data={
                    insert:{
                        list:[],
                        base:this.getBaseObject(),
                    },
                    update:{
                        list:[],
                        base:this.getBaseObject("update"),
                    },
                };
                xmcy.data=data;
                let xmid=this.parent.id;
                let validate=()=>{
                    let list=xmcy.list;
                    let headers=xmcy.headers;
                    for(let h of headers){
                        if(h.required){
                            h.validate=value=>{
                                if(!value){
                                    return h.label+"必填";
                                }
                                return "";
                            };
                        }
                    }
                    let flag=fus.excel("项目成员").headers(headers).data(list).validate().warn(warn).one();
                    if(!flag){
                        throw this.xmcy.error;
                    }
                };
                let formatData=()=>{
                    let list=xmcy.list;
                    let emp=[];
                    let empMap={};
                    list.forEach(item=>{
                        if(item.id){
                            data.update.list.push({...item,...data.update.base});
                        }else{
                            data.insert.list.push({...item,...data.insert.base,xm:xmid});
                            emp.push(item.gh);
                            empMap[item.gh]="";
                        }
                    });

                    let users=fco.open().select("id,employeenum").from("ccuser").where(`employeenum in ('${emp.join("','")}')`).list();
                    this.console.log("formatData.users",users);
                    users.forEach(user=>{
                        empMap[user.employeenum]=user.id;
                    });
                    this.console.log("formatData.emp",empMap);
                    let inserts=data.insert.list;
                    inserts.forEach(item=>{
                        item.cy=empMap[item.gh];
                        if(item.cy==""){
                            throw warn(`工号${item.gh}没匹配到成员`);
                        }
                    });
                    end();
                };
                let warn=msg=>{
                    this.xmcy.error=msg;
                    this.xmcy.loading=false;
                    return msg;
                };
                let end=()=>{
                    this.xmcy.error="";
                    this.xmcy.loading=false;
                    this.xmcy.percent.value=100;
                    this.xmcy.percent.text="验证无误，可以提交数据。";
                    for(let item of this.xmcy.data.insert.list){
                        delete item.error;
                    }
                };
                fus.excelToJson(file).headers(headers).data(xmcy).execute([validate,formatData],warn);
            },
            doSave(){
                let data=this.xmcy.data;
                let inserts=data.insert.list;
                fco.beginTest();
                if(inserts.length>0){
                    fco.testFaild();
                    let flag=fco.open().insert("xmcy").values(inserts).execute();
                    if(!flag){
                        throw this.warnMsg("数据新增失败").msg;
                    }
                }
                let updates=data.update.list;
                if(updates.length>0){
                    fco.testSuccess();
                    let flag=fco.open().update("xmcy").set().list(updates);
                    if(!flag){
                        return this.warnMsg("数据修改失败").msg;
                    }
                }
                fco.endTest();
            },
            reset(){
                this.xmcy.loading=false;
                this.xmcy.fileName="";
                this.xmcy.error="";
                this.xmcy.list=[];
                this.xmcy.data={};
                this.xmcy.percent={value:0,text:"请选择文件"};
                this.console.log("xmcy has reset");
            },
            getBaseObject(type = "insert") {
                let userId = this.user.id;
                if (type == "update") {
                    return {lastModified: userId};
                }
                return {ownerid: userId, createbyid: userId, lastModified: userId};
            },
            warnMsg(msg) {
                this.console.log(msg);
                this.$message({
                    message: msg,
                    type: 'warning',
                    offset: 50
                });
                this.xmcy.loading=false;
                return {msg};
            },
            successMsg(msg) {
                this.$message({
                    message: msg,
                    type: 'success',
                    offset: 50
                });
                return {msg};
            },
            errorMsg(msg) {
                this.$message({
                    message: msg,
                    type: 'error',
                    offset: 50
                });
                return {msg};
            },
            //自定义方法结束
        }
    };
</script>
<style>
    .xmcy {
        height: 100%;
        width: 100%;
        padding: 0px !important;
        margin: auto;
    }
    .xmcy-item{
        padding:5px;
    }
    .xmcy-text-center{
        text-align: center;
    }
    .xmcy-text-right{
        text-align: right;
    }
    .xmcy-block-center{
        margin: auto;
    }

</style>
