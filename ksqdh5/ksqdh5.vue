<template>
    <div style="padding:1em 0.5em;background:#ffffff;">
        <el-row>
            <el-col style="padding:1em 0;" v-if="isMobile">
                <el-page-header @back="goBack" content="是否开始抢单">
                </el-page-header>
                <el-divider></el-divider>
            </el-col>
            <el-col>
                <el-form label-position="right" label-width="100px">
                    <el-form-item style="text-align: center;" label-width="0px">
                        <el-button type="primary" :size="inputSize" @click="doSaveXmbm" style="margin-top:1em;">确认</el-button>
                    </el-form-item>
                </el-form>
            </el-col>
        </el-row>
    </div>
</template>

<script >
    import axios from "../../utils/http";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import {fccopen as fco} from "../../utils/fccopen";
    export default {
        name: "my-button",
        props: {
            elePropObj: {
                type: Object,
                default: () => ({username:"lijun1@cloudcc.com",password:"cloudcc2022"}),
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
                isMobile:false,
                inputSize: 'medium',  // medium、small 和 mini
                fullscreenLoading: false,
                componentInfo: {
                    component: "ksqd-mobile",
                    compName: "开始抢单H5",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "基础组件",
                    compDesc: "常用的操作按钮。",
                    /* 组件分类：
                     * public: 公开组件（其他组织可见）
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
                    unit: {
                        lable: "单位",
                        type: "option",
                        options: [
                            {
                                value: "px",
                                label: "像素",
                            },
                            {
                                value: "%",
                                label: "百分比",
                            },
                            {
                                value: "hw",
                                label: "视口",
                            },
                        ],
                    },
                    width: {
                        lable: "宽",
                        type: "input",
                        inputType: "number",
                    },
                    height: {
                        lable: "高",
                        type: "input",
                        inputType: "number",
                    },
                    top: {
                        lable: "y 坐标",
                        type: "input",
                        inputType: "number",
                    },
                    left: {
                        lable: "x 坐标",
                        type: "input",
                        inputType: "number",
                    },
                },
                propObj: {
                    id: "",
                    username:"lijun1@cloudcc.com",
                    password:"cloudcc2022",
                    pageApi: "createPage",
                    defaultValue: "按钮-dev",
                    type: "primary",
                    fontSize: 16,
                    functionContent: `function test(conext,value) {
              alert(JSON.stringify(value.getObject()))
          }`,
                    handleComponentId: "",
                    axiosAddres: "http://localhost:8080/api/pc/1.0/school/add",
                    className: "",
                },
                propOption: {
                    className: {
                        lable: "tailwind样式，'cc-'开头,多个空格隔开",
                        type: "input",
                    },
                    username: {
                        lable: "账号",
                        type: "input",
                    },
                    password: {
                        lable: "密码",
                        type: "input",
                    },
                    defaultValue: {
                        lable: "默认值",
                        type: "defaultValueInput",
                    },
                    type: {
                        lable: "主题",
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
                        lable: "字号",
                        type: "input",
                        inputType: "number",
                    },
                    handleComponentId: {
                        lable: "组件ID,使用英文逗号分隔",
                        type: "input",
                    },
                    functionContent: {
                        lable: "方法体",
                        type: "code",
                    },
                    axiosAddres: {
                        lable: "网络请求地址",
                        type: "code",
                    },
                },
                events:{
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
                eventsOption:{
                    myCreated: {
                        lable: "创建：",
                        type: "code",
                    },
                    myMounted: {
                        lable: "显示：",
                        type: "code",
                    },
                    myDestroyed: {
                        lable: "销毁：",
                        type: "code",
                    },
                    myMouseover: {
                        lable: "鼠标移入：",
                        type: "code",
                    },
                },
                animations: [],
                groupStyle: {},
                isLock: false,
                options: [],
                zt:'',
                qdpd:{
                    id:"",
                },
                value:[],
                isDisable:true,
                url:"https://ap1.apis.cloudcc.cn/api/openCall/common"
            };
        },
        created() {
            if (this.$Components.get('editMode') == "edit") { // 编辑模式不触发
                return
            }
            let myCreated = eval(
                "(false || " + this.eleEventObj.myCreated + ")"
            );
            myCreated(this)
            this.createdInit();
        },
        mounted() {
        },
        destroyed() {
            let myDestroyed = eval(
                "(false || " + this.eleEventObj.myDestroyed + ")"
            );
            myDestroyed(this)
        },
        methods: {
            createdInit(){
                let params=fus.getParameters();
                if(params.recordId){
                    this.qdpd.id=params.recordId;
                }else{
                    this.qdpd.id=fus.getDetailId();
                }
                fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
                this.isMobile=!fus.isWindows();
            },
            myMouseover() {
                let mouseoverEvent = eval(
                    "(false || " + this.eleEventObj.myMouseover + ")"
                );
                mouseoverEvent(this)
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
            doSaveXmbm(){
                console.log(this.qdpd.id);
                
                let res=fco.callJava()
                    .class("Ksqd")
                    .method("ksqds")
                    .params()
                    .string(this.qdpd.id)
                    .send();
                if(res.result){
                    this.$message.success(res.data.message);
                    if(this.isMobile){
                        // this.goBack();
                        window.history.go(-1); 
                    }else{
                        setTimeout(()=>{
                            top.location.reload();
                        },1000);
                    }
                }else{
                    this.$message.error(res.returnInfo)
                }
                fco.open().update().set().where().execute();
            },
            goBack(){
                let a=window.location;
                let id=this.qdpd.id;
                a.href=`${a.origin}/ltnh5/#/views/home-page/generic-object/Detail?recordId=${id}`;
            },


        },
    };
</script>
<style >
    .dev-button {
        height: 100%;
        width: 100%;
        padding: 0px !important;
    }
    .dev-button .el-button {
        height: 100%;
        width: 100%;
        padding: 0px !important;
    }
</style>