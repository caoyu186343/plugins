<template>
    <div>
        <el-row>
            <el-col class="xmcy-btns">
                <el-button type="primary"
                           @click="doImp"
                           :size="xmcy.size.button"
                           v-if="false"
                >导入</el-button>
                <el-button type="primary"
                           @click="doExp"
                           :size="xmcy.size.button"
                >导出</el-button>
            </el-col>
            <el-col>
                <el-table :data="xmcy.list"
                          height="250"
                          align="center"
                          :size="xmcy.size.table"
                          border
                          stripe
                >
                    <el-table-column type="index"
                                     label="序号"
                                     align="center"
                                     fixed
                    ></el-table-column>
                    <el-table-column v-for="(item,index) in xmcy.header"
                                     :key="index"
                                     :fixed="item.fixed"
                                     :prop="item.field"
                                     :label="item.label"
                                     :align="item.align"
                    >
                    </el-table-column>
                </el-table>
            </el-col>
        </el-row>
        <el-dialog title="项目成员导入"
                   :visible.sync="xmcy.showImp"
                   :before-close="beforeClose"
                   width="40vw"
                   :modal="true"
                   :close-on-click-modal="false"
                   append-to-body
        >
            <impxmcy :base="xmcy.base" :user="xmcy.user" :elePropObj="elePropObj" ref="impxmcy"></impxmcy>
        </el-dialog>
        <slot :data="xmcy"></slot>
    </div>
</template>



<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import impxmcy from "../impxmcy/impxmcy.vue"

    export default {
        name: "dev-button",
        components: {
            impxmcy,
        },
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
                default: () => ({}),
            }
        },
        data() {
            return {
                console:{
                    log(){},
                    error(){},
                    warn(){},
                },
                xmcy:{
                    size:{
                        input:"small",
                        button:"mini",
                        table:"small",
                    },
                    base:{},
                    user:{},
                    header:[
                        {
                            label:"成员",
                            field:"cy",
                            fixed:true,
                            align:"center",
                        },
                        {
                            label:"工号",
                            field:"gh",
                            align:"center",
                        },
                        {
                            label:"角色",
                            field:"jsnew",
                            align:"center",
                        },
                        {
                            label:"产品线",
                            field:"cpx",
                            align:"center",
                        },
                    ],
                    empty:{
                        cy:'',
                        gh:'',
                        jsnew:'',
                        cpx:'',
                    },
                    list:[],
                    showImp:false,
                },
                fullscreenLoading: false,
                componentInfo: {
                    component: "xmcy-list",
                    compName: "展示项目成员列表",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "基础组件",
                    compDesc: "展示项目成员列表",
                    /* 组件分类：
                     * public: 公开组件（其他组织可见）
                     * private：私有组件（自己组织可见）
                     * beta：组件测试版本
                     */
                    category: "private", // public  private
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
                    unit: {
                        lable: "label.custom.unit",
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
                    pageApi: "createPage",
                    defaultValue: "按钮-dev",
                    type: "primary",
                    fontSize: 16,
                    username: "lijun1@cloudcc.com",
                    password: "cloudcc2022",
                    functionContent: `function test(conext,value) {
              alert(JSON.stringify(value.getObject()))
          }`,
                    handleComponentId: "",
                    axiosAddres: "http://localhost:8080/api/pc/1.0/school/add",
                    className: "",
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
                    className: {
                        lable: "tailwind样式，'cc-'开头,多个空格隔开",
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
            };
        },
        watch: {
            //监控data中的数据变化
            "xmcy.base":{
                handler(newObj,oldObj){
                    if(newObj&&oldObj){
                        if(newObj.id!=oldObj.id){
                            this.loadXmcy();
                        }
                    }
                },
                immediate:true,
                deep:true
            }
        },
        created() {
            if (this.$Components.get('editMode') == "edit") { // 编辑模式不触发
                return
            }
            let myCreated =()=>{};
            myCreated(this)
            this.createdInit();
        },
        mounted() {
            this.mountedInit();
        },
        destroyed() {
            let myDestroyed =()=>{};
            myDestroyed(this)
        },
        methods: {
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
                let components = this.elePropObj.handlComponentId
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
            createdInit(){
                fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
                let detailId = fus.getDetailId();
                if (detailId) {
                    this.xmcy.base=fco.open().select().from("xmxx").where(`id='${detailId}'`).one();
                }
                let userId = fus.getUserId();
                if (userId) {
                    this.xmcy.user={id:userId};
                }
                window.fco=fco;
                if(fus.isLocal()){
                    this.console=console;
                }
                this.loadXmcy();
            },
            mountedInit(){
                try{
                    let ele = document.querySelector("#relationInfoBox > div.el-card.is-always-shadow > div > div > div > div.activeDynamicContent > svg");
                    const event = new MouseEvent('click', {
                        view: window,
                        bubbles: true,
                        cancelable: true
                    });
                    ele.dispatchEvent(event);
                }catch (e) {
                    e;
                }
                try {
                    let delMenu = function (arr) {
                        let menus = document.querySelectorAll("ul.relatList>li ,dl");
                        let del = (text) => {
                            for (let n = 0; n < menus.length; n++) {
                                if (menus[n].innerText.indexOf(text) > -1) {
                                    menus[n].parentNode.removeChild(menus[n]);
                                }
                            }
                        };
                        for (let a of arr) {
                            del(a);
                        }
                    }
                    delMenu(["项目成员", "软件信息", "硬件信息", "相关干系人信息", "发运地址"]);
                } catch (e) {
                    e;
                }
            },
            loadXmcy(){
                let xmid = this.xmcy.base.id;

                // this.pzgljzdy();


                let res=fco.callJava().class("Xmcyslb").method("xmcys").params().string(xmid).send();
                if (res.returnInfo) {
                    this.$message.error(res.returnInfo)
                } else {
                    this.xmcy.list= res.data.message
                }
                // fco.callJava().class("Pzglsave").method("pzgljzdy").params().string(xmid).send(true);
                //cs.openCall("Pzglsave","queryCgsq",[id]);
                
            },
            pzgljzdy(){
              
              let xmid = this.xmcy.base.id;

              let ceshi = {
                className: 'Pzglsave',
                methodName: 'updatePZGLListBybydeleted',
                params: [
                  {
                    argType: 'java.lang.String',
                    argValue: xmid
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
            },
            doImp(){
                this.xmcy.showImp=true;
            },
            doExp(){
                let headers=this.xmcy.header;
                let list=this.xmcy.list;
                let xmmc=this.xmcy.base.name;
                let columns=[];
                for(let head of headers){
                    columns.push({key:head.field,header:head.label});
                }
                //fus.excel("【"+xmmc+"】项目成员数据").headers(headers).data(list).exp();
                let warn=a=>{
                    throw a;
                };
                let fileName="【"+xmmc+"】项目成员数据"+(new Date().getTime());
                let sheets=[
                    {
                        name: "项目成员数据",
                        columns,
                        data:list,
                    },
                ];
                fus.excel2.exp({fileName,sheets,warn});
            },
            beforeClose(done){
                this.$refs.impxmcy.reset();
                done();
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
                            if (res.returnCode == 200 || "1" == res.returnCode) {
                                this.$message({
                                    message: "提交成功",
                                    type: "success",
                                });
                            }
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
    .el-table{
        background: #fbfdfb;
    }
    .el-table-column{
        background: #fbfdfb;
    }
    .xmcy-btns{
        text-align: right;
        padding:0.5em;
    }
</style>