<template>
    <div class="ctjh" v-loading="ctjh.loading">
        <el-row>
            <td>机柜类型</td>
                        <td>
                  <el-select v-model="ctjh.jglx"
                                  :size="small"
                                  
                      required>
                      <el-option
                          v-for="item in jglxoptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value">
                      </el-option>
                  </el-select>
              </td>
              <td>是否加急设计</td>
                        <td>
                  <el-select v-model="ctjh.jjsj"
                                  :size="small"
                                  
                      required>
                      <el-option
                          v-for="item in jjsjoptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value">
                      </el-option>
                  </el-select>
              </td>
      </el-row>
      <el-row>
            <td>是否加急测试</td>
                        <td>
                  <el-select v-model="ctjh.sfjjcs"
                                  :size="small"
                                  
                      required>
                      <el-option
                          v-for="item in sfjjcsoptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value">
                      </el-option>
                  </el-select>
              </td>
              <td></td>
             <td>加急费用预算(元)</td><td><el-input v-model="ctjh.jjfy" type="number" required></el-input></td>
      </el-row>
      <el-row>
            <td>是否需要专车发运</td>
                        <td>
                  <el-select v-model="ctjh.sfzcfy"
                                  :size="small"
                                  
                      required>
                      <el-option
                          v-for="item in sfzcfyoptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value">
                      </el-option>
                  </el-select>
              </td>
              <td>专车费用预算</td><td><el-input v-model="ctjh.zcfy" type="number" required></el-input></td>
      </el-row>
      <el-row>
            <td>加急原因</td>
                        <td>
                  <el-select v-model="ctjh.spyy"
                                  :size="small"
                                   style="width:350px"
                      required>
                      <el-option
                          v-for="item in soyyoptions"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value">
                      </el-option>
                  </el-select>
              </td>
              
      </el-row>
        <el-row v-if="this.ctjh.spyy == '其他原因' " >
            <el-col >说明：</el-col>
            <el-col>
                <el-input type="textarea"
                          v-model="ctjh.sm"
                          rows="3"
                required></el-input>
            </el-col>
            
        </el-row>
        <el-row >
            <el-col class="ctjh-right">
                <el-button :size="ctjh.size.button"
                           @click="doCancel"
                >取消
                </el-button>
                <el-button type="primary"
                           :size="ctjh.size.button"
                           @click="doSave"
                >确认
                </el-button>
            </el-col>
        </el-row>
        <slot :data="ctjh"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fengerUtils as fus} from "../../utils/fengerUtils";

    export default {
        name: "ctjh",
        components: {},
        props: {
            elePropObj: {
                type: Object,
                default: () => ({
                    dialogTitle: "集成制造计划提交审批",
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
                jglxoptions: [
                    { value: '标准', label: '标准' },
                    { value: '非标', label: '非标' },
                ],
                jjsjoptions: [
                    { value: '是', label: '是' },
                    { value: '否', label: '否' },
                ],
                sfjjcsoptions: [
                    { value: '是', label: '是' },
                    { value: '否', label: '否' },
                ],
                sfzcfyoptions: [
                    { value: '是', label: '是' },
                    { value: '否', label: '否' },
                ],
                soyyoptions: [
                    { value: '公司S级客户项目', label: '公司S级客户项目' },
                    { value: '行业突破/首台套项目', label: '行业突破/首台套项目' },
                    { value: '客户现场临时故障停机项目', label: '客户现场临时故障停机项目' },
                    { value: '升级改造扩容项目', label: '升级改造扩容项目' },
                    { value: '项目合同工期短', label: '项目合同工期短' },
                    { value: '特批移交项目', label: '特批移交项目' },
                    { value: '特批启动项目', label: '特批启动项目' },
                    { value: '国际项目船期提前', label: '国际项目船期提前' },
                    { value: '联络会方案配置沟通耗时长', label: '联络会方案配置沟通耗时长' },
                    { value: '客户预付款未达无法启动', label: '行业突破/首台套项目' },
                    { value: '非标物资采购周期不足', label: '行业突破/首台套项目' },
                    { value: '图纸设计下发晚', label: '行业突破/首台套项目' },
                    { value: '工程项目启动晚', label: '工程项目启动晚' },
                    { value: '销售合同移交晚', label: '销售合同移交晚' },
                    { value: '其他原因', label: '其他原因' },
                    
                ],	
                ctjh: {
                    loading: false,
                    size: {
                        input: "small",
                        table: "small",
                        button: "small"
                    },
                    base: {},
                    user: {id: "0052022C312B2C9XDI7v"},
                    spyy:"",
                    zcfy:"",
                    sfzcfy:"",
                    jjfy:"",
                    sfjjcs:"",
                    jjsj:"",
                    jglx:"",
                    sm:""
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "ctjh-tjsp-component1",
                    // 按钮
                    compName: "集成制造计划提交审批",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "集成制造计划提交审批",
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
                    dialogTitle: "集成制造计划提交审批",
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
                this.testLog();
            },
            mountedInit() {
                console.warn("今天是", fus.dateFormat('yyyy年MM月dd日', new Date()));
                console.warn("当前组件：hls_ctjh_tjsp.vue");
            },

            doSave() {
                let ccdk={};
                try {
                    ccdk = window.$CCDK;
                } catch (e) {
                    e;
                }
                let checks=document.querySelectorAll("#table label.is-checked");
                if(checks.length>0){
                    if(this.ctjh.jglx==""){
                        this.warnMsg("请选择机柜类型！");
                        return false;
                    }

                    if(this.ctjh.jjsj==""){
                        this.warnMsg("请选择是否加急设计！");
                        return false;
                    }

                    if(this.ctjh.sfjjcs==""){
                        this.warnMsg("请选择是否加急测试！");
                        return false;
                    }

                    if(this.ctjh.jjfy==""){
                        this.warnMsg("请输入加急费用！");
                        return false;
                    }
                     if(this.ctjh.sfzcfy==""){
                        this.warnMsg("请选择是否专车发运！");
                        return false;
                    }

                    if(this.ctjh.zcfy==""){
                        this.warnMsg("请输入专车费用！");
                        return false;
                    }
                   

                    if(this.ctjh.spyy==""){
                        this.warnMsg("请选择加急原因！");
                        return false;
                        

                    }

                    
                    if(this.ctjh.spyy=="其他原因"  && this.ctjh.sm==""){
                        this.warnMsg("请输入说明！");
                        return false;
                    }

                    this.ctjh.loading = true;
                    let param={
                        argType:'java.util.Map',
                        argValue:{
                            ids:[],
                            spyy:this.ctjh.spyy,
                            zcfy:this.ctjh.zcfy,
                            sfzcfy:this.ctjh.sfzcfy,
                            jjfy:this.ctjh.jjfy,
                            sfjjcs:this.ctjh.sfjjcs,
                            jjsj:this.ctjh.jjsj,
                            jglx:this.ctjh.jglx,
                            sm:this.ctjh.sm,
                        }
                    };
                    checks.forEach(item=>{
                        let tr=item.parentNode.parentNode.parentNode;
                        let bh=tr.querySelector("a");
                        if(bh){
                            let url=bh.href;
                            let id=url.split("detail/")[1].split("/DETAIL")[0];
                            param.argValue.ids.push(id);
                        }
                    });
                    ccdk.CCCommon.post("CtjhUtils","allowApproval",[param])
                        .then(r=>{
                            this.console.log(r);
                            ccdk.CCCommon.post("CtjhUtils","submitApprovalNew",[param])
                                .then(res=>{
                                    this.console.log(res);
                                    this.successMsg("提交审批成功！");
                                    this.ctjh.loading = false;
                                    this.doCancel();

                                })
                                .catch(error=>{
                                    this.console.error(error);
                                    let msg=error.data.returnInfo;
                                    this.errorMsg("提交审批失败："+msg.replace("java.lang.Exception:",""));
                                    this.ctjh.loading = false;
                                });
                        })
                        .catch(error=>{
                            this.console.error(error);
                            let msg=error.data.returnInfo;
                            this.errorMsg(msg.replace("java.lang.Exception:",""));
                            this.ctjh.loading = false;
                        });

                }else{
                    this.warnMsg("请选择数据！");
                    this.ctjh.loading = false;
                }

            },
            doCancel() {
                fus.refreshList();
                fus.closeDialog(this.elePropObj.dialogTitle);
            },
            testLog() {
                if (fus.isLocal()) {
                    this.console = console;
                    window.fengerVue = this;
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
    .ctjh {
        height: 100%;
        width: 100%;
        padding: 5px !important;
        margin: auto;
    }

    .ctjh .ctjh-right {
        padding: 1em;
        text-align: right;
    }
</style>
