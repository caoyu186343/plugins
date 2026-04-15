<template>
    <div class="xmwl">
        <el-row :gutter="10" style="margin-bottom: 10px;">
            <el-col :span="12">
                <table class="noborder" cellpadding="0" cellspacing="0">
                    <tr>
                        <td v-for="cell in keywordCells" :key="cell.key">
                            <span v-if="cell.type==='label'">{{cell.item.label}}</span>
                            <el-input v-else v-model="cell.item.value"
                                          :size="myData.size.input"
                                          clearable
                                          @clear="doQuery"
                                >
                                </el-input>
                        </td>
                        <td>
                            <el-button :size="myData.size.button" @click="doQuery">搜索</el-button>
                        </td>
                    </tr>
                </table>
            </el-col>
        </el-row>
        <el-row>
            <el-col :span="24">
                <el-table
                        :data="xmwlList"
                        style="width: 100%"
                        height="60vh"
                        :size="myData.size.table"
                        stripe
                        border
                >
                    <el-table-column
                            v-for="header in myData.xmwl.header"
                            :key="header.field"
                            :prop="header.field"
                            :label="header.label"
                            :width="header.width"
                    >
                    </el-table-column>
                </el-table>
            </el-col>
        </el-row>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccservice as fcs} from "../../utils/fccservice"

    export default {
        name: "bgcxXmwl",
        components: {},
        props: {
            elePropObj: {
                type: Object,
                default: () => ({username: "lijun1@cloudcc.com", password: "cloudcc2022"}),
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
                xmwlList:[],
                myData:{
                    size:{
                        input:"small",
                        table:"small",
                        button:"small"
                    },
                    xmwl:{
                        keyword:[
                            {
                                field:"wlbm",
                                label:"物料编码",
                                value:""
                            },
                            {
                                field:"wlmc",
                                label:"物料名称",
                                value:""
                            }
                        ],
                        header:[
                            {
                                field:"name",
                                label:"项目物料编号"
                            },
                            {
                                field:"wlbm",
                                label:"物料编码"
                            },
                            {
                                field:"wlmc",
                                label:"物料名称"
                            },
                            {
                                field:"sl",
                                label:"数量",
                                width:50
                            },
                            {
                                field:"bgsl",
                                label:"变量数量",
                                width:80
                            },
                            {
                                field:"bghsl",
                                label:"变更后数量",
                                width:100
                            },
                            {
                                field:"bgcxname",
                                label:"变更查询"
                            }
                        ]
                    }
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "bgcx_xmwl-component",
                    // 按钮
                    compName: "变更查询-项目物料",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "查询项目物料",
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
                            {select zzhy,sjlx,dhhywx,khmc,EndUser,hhcpx from Opportunity where id ='00220258FC231ADAoOmE'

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
                    username: {
                        lable: "管理员账号",
                        type: "input",
                    },
                    password: {
                        lable: "管理员密码",
                        type: "input",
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
            keywordCells() {
                const cells = [];
                this.myData.xmwl.keyword.forEach((item, index) => {
                    const fieldKey = item.field || index;
                    cells.push({key: fieldKey + "-label", type: "label", item});
                    cells.push({key: fieldKey + "-input", type: "input", item});
                });
                return cells;
            }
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
        },
        mounted() {
            if (this.$Components.get("editMode") == "edit") {
                // 编辑模式不触发
                return;
            }
            let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
            myMounted(this);
            fcs.init({username: this.elePropObj.username, password: this.elePropObj.password});
            this.queryByUrlSearch();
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
            queryByUrlSearch(){
                document.title="变更记录查询";
                let params=this.getParameters();
                let wlbm=decodeURIComponent(params.wlbm||"");
                let xmxx=params.xmxx;
                let keyword=this.myData.xmwl.keyword;
                for(let item of keyword){
                    if(item.field=="wlbm"){
                        item.value=wlbm;
                        break;
                    }
                }
                let where=` xmxx='${xmxx}'`;
                if(wlbm!=""){
                    where+=` and (wlbm='${wlbm}' or currentWlbm='${wlbm}')`;
                }
                let sql="select * from ( " +
                    "select xmwl.name,xmwl.wlpz," +
                    "pzgl.name as wlmc,xmwl.wlbm,ifnull(pzgl.wlbh,xmwl.wlbm) as currentWlbm,xmwl.sl,xmwl.bgsl,xmwl.bghsl,bgcx.name as bgcxname,bgcx.xmbh xmxx " +
                    "from xmwl left join pzgl on pzgl.id=xmwl.wlpz " +
                    "left join bgcx on bgcx.id=xmwl.bgcx and bgcx.  bgdzt ='已审批'"+
                    `) as bgxmwl where ${where}`;
                /*let code=`
                fenger.cqlQuery("xmwl","${sql}","xmwl");
                `;
                fenger.execute(code);*/
                this.xmwlList=fcs.cqlQuery("xmwl",sql);
            },
            doQuery(){
                let params=this.getParameters();
                let where=`xmxx='${params.xmxx}'`;
                let keyword=this.myData.xmwl.keyword;
                for(let item of keyword){
                    if(item.value!=""){
                        if(item.field=="wlbm"){
                            where+=` and (wlbm like '%${item.value}%' or currentWlbm like '%${item.value}%')`;
                        }else{
                            where+=` and ${item.field} like '%${item.value}%'`;
                        }
                    }
                }
                let sql="select * from ( " +
                    "select xmwl.name,xmwl.wlpz," +
                    "pzgl.name as wlmc,xmwl.wlbm,ifnull(pzgl.wlbh,xmwl.wlbm) as currentWlbm,xmwl.sl,xmwl.bgsl,xmwl.bghsl,bgcx.name as bgcxname,xmwl.xmxx " +
                    "from xmwl left join pzgl on pzgl.id=xmwl.wlpz " +
                    "left join bgcx on bgcx.id=xmwl.bgcx " +
                    "where xmwl.is_deleted=0"+
                    `) as bgxmwl where ${where}`;
               /* let code=`
                fenger.cqlQuery("xmwl","${sql}","xmwl");
                console.log(this.xmwlList);
                `;
                fenger.execute(code);*/
                console.log("sql=" + sql);
                this.xmwlList=fcs.cqlQuery("xmwl",sql);
            },
            getParameters(){
                let obj={};
                let href=top.location.href;
                let arr=href.split("?");
                if(arr.length>0){
                    let params=arr[1].split("&");
                    for(let param of params){
                        let pars=param.split("=");
                        let key=pars[0];
                        let val=pars[1];
                        if(obj[key]){
                            let val0=obj[key];
                            obj[key]=[val0];
                        }
                        if(obj[key] instanceof Array){
                            obj[key].push(val);
                        }else{
                            obj[key]=val;
                        }
                    }
                }
                return obj;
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
    .xmwl {
        height: 100%;
        width: 100%;
        margin-top: 10px;
    }
    .noborder{
        width: 99%;
        border: none;
    }
    .noborder td{
        border:none;
        white-space: nowrap;
        padding: 0 5px;
    }
</style>
