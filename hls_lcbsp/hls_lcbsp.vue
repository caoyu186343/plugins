<template>
    <div class="lcbsp" v-loading="lcbsp.loading">
        <data-edit :help="false"
                   :items="lcbsp.items"
                   :orders="lcbsp.orders"
                   :length="13"
                   :data="lcbsp.data"
                   :span="8"
                   :upload="getUploadParams"
                   @download="downloadFile"
        ></data-edit>
        <div style="padding-bottom: 10px;">
            <el-row :gutter="50">
                <el-col :span="12" style="text-align: right;">
                    <el-button :size="lcbsp.size.button"
                               v-if="showApproval()"
                               type="primary"
                               @click="doApproval"
                               :disabled="lcbsp.disabled"
                    >提交审批</el-button>
                    &nbsp;
                    <el-button :size="lcbsp.size.button"
                               type="primary"
                               @click="doConfirm"
                               v-if="showConfirm()"
                               :disabled="lcbsp.disabled"
                    >确认</el-button>
                </el-col>
                <el-col :span="12">
                    <el-button :size="lcbsp.size.button"
                               type="info"
                               @click="doCancel"
                    >取消</el-button>
                </el-col>
            </el-row>
        </div>
        <slot :data="lcbsp.data"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import dataEdit from "../../utils/common/dataEditor.vue";

    export default {
        name: "lcbsp",
        components: {
            dataEdit,
        },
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
                showLog: true,
                lcbsp: {
                    loading: false,
                    disabled:false,
                    size:{
                        input:"small",
                        table:"small",
                        button:"small"
                    },
                    params:[
                        {
                            label:"项目ID",
                            field:"detailId",
                            required:true,
                            value:""
                        },
                        {
                            label:"用户ID",
                            field:"userId",
                            required:false,
                            value:""
                        }
                    ],
                    detailId:"a0120233915FBE8qlv64",
                    xmxx:{},
                    userId:"0052022C312B2C9XDI7v",
                    upload:{
                        hostname:"",
                        token:""
                    },
                    orders:["xmzhk","htydhk","lcbyhk","dqlcb","lcbfprq","name","ishk","yhqzrq","yhqzbg","zlypbfj"],
                    items: {
                        xmdy: {
                            field: "xmdy",
                            label: "项目定义",
                            type: "text",
                            readonly: true,
                            show: false
                        },
                        xmmc: {
                            field: "xmmc",
                            label: "项目名称",
                            type: "text",
                            readonly: true,
                            show: false
                        },
                        name: {
                            field: "name",
                            label: "本次翻牌里程碑",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        dqlcb: {
                            field: "dqlcb",
                            label: "当前里程碑",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        lcbfprq: {
                            field: "lcbfprq",
                            label: "当前里程碑翻牌日期",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        lcbyhk: {
                            field: "lcbyhk",
                            label: "本次翻牌里程碑已回款（%）",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        htydhk: {
                            field: "htydhk",
                            label: "合同约定回款（%）",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        xmzhk: {
                            field: "xmzhk",
                            label: "项目总回款（%）",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        hte: {
                            field: "hte",
                            label: "合同额",
                            type: "text",
                            readonly: true,
                            show: false
                        },
                        yhgz: {
                            field: "yhgz",
                            label: "用户是否盖章",
                            type: "select",
                            show: false,
                            readonly: false,
                            required: true,
                            placeholder: "请选择用户是否盖章",
                            options: [
                                {
                                    label: "否",
                                    value: "否"
                                },
                                {
                                    label: "是",
                                    value: "是"
                                }
                            ]
                        },
                        yhqzrq: {
                            field: "yhqzrq",
                            label: "验收单签字日期",
                            type: "date",
                            placeholder: "请选择验收单签字日期",
                            show: true,
                            readonly: false,
                            required: true,
                            dateoptions:{
                                disabledDate(time) {
                                    let lcbfprq=this.lcbsp.data.lcbfprq;
                                    console.log(lcbfprq)
                                    return time.getTime() > Date.now();
                                }
                            }
                        },
                        xmccrq: {
                            field: "xmccrq",
                            label: "项目出厂日期",
                            type: "date",
                            placeholder: "请选择项目出厂日期",
                            show: true,
                            readonly: false,
                            required: true,
                            dateoptions:{
                               disabledDate(time) {
                                    let lcbfprq=this.lcbsp.data.lcbfprq;
                                    console.log(lcbfprq)
                                    return time.getTime() > Date.now();
                                }
                            }
                        },
                        yhqzbg: {
                            field: "yhqzbg",
                            label: "验收单",
                            type: "file",
                            placeholder: "请选择验收单",
                            show: true,
                            readonly: false,
                            required: true,
                            multiple: true,
                            button:{
                                text:"选择验收单",
                            },
                            span:12,
                        },
                        blank:{
                        },
                        spyy:{
                            field: "spyy",
                            label:"审批原因",
                            type: "text",
                            show: true,
                            readonly: false,
                            required: true,
                            placeholder: "请输入审批原因",
                            span:16,
                        },
                        zlypbfj: {
                            field: "zlypbfj",
                            label: "质量验评表附件",
                            type: "file",
                            placeholder: "请选择质量验评表",
                            show: true,
                            readonly: false,
                            required: true,
                            multiple: true,
                            button:{
                                text:"选择质量验评表",
                            },
                            span:12,
                        },
                        ishk:{
                            label:"是否满足回款要求",
                            type: "text",
                            show: false,
                            readonly: true,
                            required: false,
                        },
                        tpqdbs:{
                            label:"特批启动标识",
                            type: "text",
                            show: false,
                            readonly: true,
                            required: false,
                        },
                    },
                    oldItems: {
                        f11: {
                            field: "xmdy",
                            label: "项目定义",
                            type: "text",
                            readonly: true,
                            show: false
                        },
                        f12: {
                            field: "xmmc",
                            label: "项目名称",
                            type: "text",
                            readonly: true,
                            show: false
                        },
                        f6: {
                            field: "name",
                            label: "本次翻牌里程碑",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        f4: {
                            field: "dqlcb",
                            label: "当前里程碑",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        f5: {
                            field: "lcbfprq",
                            label: "当前里程碑翻牌日期",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        f3: {
                            field: "lcbyhk",
                            label: "里程碑已回款（%）",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        f2: {
                            field: "htydhk",
                            label: "合同约定回款（%）",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        f1: {
                            field: "xmzhk",
                            label: "项目总回款（%）",
                            type: "text",
                            readonly: true,
                            show: true
                        },
                        f8: {
                            field: "hte",
                            label: "合同额",
                            type: "text",
                            readonly: true,
                            show: false
                        },
                        f9: {
                            field: "yhgz",
                            label: "用户是否盖章",
                            type: "select",
                            show: false,
                            readonly: false,
                            required: true,
                            placeholder: "请选择用户是否盖章",
                            options: [
                                {
                                    label: "否",
                                    value: "否"
                                },
                                {
                                    label: "是",
                                    value: "是"
                                }
                            ]
                        },
                        f7: {
                            field: "yhqzrq",
                            label: "验收单签字日期",
                            type: "date",
                            placeholder: "请选择验收单签字日期",
                            show: true,
                            readonly: false,
                            required: true,
                            dateoptions:{
                                disabledDate(time) {
                                    return time.getTime() > Date.now();
                                }
                            }
                        },
                        f14: {
                            field: "xmccrq",
                            label: "项目出厂日期",
                            type: "date",
                            placeholder: "请选择项目出厂日期",
                            show: true,
                            readonly: false,
                            required: true,
                            dateoptions:{
                                
                            }
                        },
                        f10: {
                            field: "yhqzbg",
                            label: "验收单",
                            type: "file",
                            button: "选择报告",
                            placeholder: "请选择验收单",
                            show: true,
                            readonly: false,
                            required: true,

                        },
                        f13:{
                            field:"sfhk",
                            label:"是否回款",
                            type: "select",
                            show: false,
                            readonly: false,
                            required: false,
                            placeholder: "请选择是否回款",
                            options: [
                                {
                                    label: "否",
                                    value: "否"
                                },
                                {
                                    label: "是",
                                    value: "是"
                                }
                            ],
                        },
                    },
                    data:{
                        xmdy:"",
                        xmmc:"",
                        name:"",
                        dqlcb:"",
                        lcbfprq:"",
                        lcbyhk:"",
                        htydhk:"",
                        xmzhk:"",
                        yhqzbg:"",
                        yhqzrq:"",
                        xmccrq:"",
                        whlx:"正常",
                        hte:"",
                        yhgz:"否",
                        ishk:"",
                        spyy:"",
                        zlypbfj:"",
                    }
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "lcbsp-component",
                    // 按钮
                    compName: "里程碑翻牌审批页面",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "里程碑翻牌审批页面",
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
            mountedInit(){
                this.getDetailId();
                //this.hideClose();
                this.loadData();
            },
            createdInit(){

                this.reload();
                fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
                console.log("created","当前组件","hls_lcbsp.vue");
                if(fus.isLocal()){
                    window.fengerVue=this;
                }
            },
            changeFcs(){
                return {
                    cqlQuery(table,sql){
                        return fco.open().select().from(table).sql(sql);
                    },
                    update(table,list){
                        for(let item of list){
                            item.CCObjectAPI=table;
                        }
                        let result=fco.open().update(table).set().list(list).execute();
                        return {result,returnInfo:fco.message};
                    },
                };
            },
            getUploadParams(){
                return fco.getOpenParams();
            },
            getDetailId(){
                let id=fus.getDetailId();
                if(id!=""){
                    this.lcbsp.detailId=id;
                }
                let userId=fus.getUserId();
                if(userId!=""){
                    this.lcbsp.userId=userId;
                }
            },
            changeItems(change){
                let items=this.lcbsp.items;
                let orders=this.lcbsp.orders;
                let log=this.myconsole().log;
                log("changeItems.orders",orders);
                let changeOrders={
                    remove(val){
                        let i=orders.indexOf(val);
                        if(i>-1){
                            orders.splice(i,1);
                            log("changeOrders.remove",val,orders);
                        }
                    },
                    push(val){
                        let i=orders.indexOf(val);
                        if(i==-1){
                            orders.push(val);
                            log("changeOrders.push",val,orders);
                        }
                    },
                    before(tagret,val){
                        let i=orders.indexOf(tagret);
                        if(i==-1){
                            orders.unshift(val)
                        }else{
                            orders.splice(i,0,val);
                        }
                    },
                    after(tagret,val){
                        let i=orders.indexOf(tagret);
                        if(i==-1){
                            this.push(val);
                        }else{
                            orders.splice(i+1,0,val);
                        }
                    },
                };
                for(let f in items){
                    if(change(items[f],changeOrders)==true){
                        break;
                    }
                }
            },
            initValidate(){
                let console=this.myconsole();
                return {
                    tpqd(data){
                        console.log("initValidate.tpqd",data);
                        if(data.name=="项目启动"){
                            if(data.htydhk!=undefined){
                                let val=data.htydhk.replace("%","");
                                if(val==0){
                                    return "";
                                }
                            }
                            if(data.lcbyhk!=undefined){
                                let val=data.lcbyhk.replace("%","");
                                if(val==100){
                                    return "";
                                }
                            }
                            if(data.tpqdbs!="1"){
                                return "启动款不具备翻牌条件！";
                            }
                        }
                        return "";
                    },
                }
            },
            loadData(){
                let fcs=this.changeFcs();
                let xmid=this.lcbsp.detailId;
                let xmxxs=fcs.cqlQuery("xmxx",`select * from xmxx where id='${xmid}'`);
                let xmxx=xmxxs[0];
                this.lcbsp.xmxx=xmxx;
                let xmxxvbukr = xmxx.vbukr; 
                let xmxxbgxmxx = xmxx.bgxmxx;

                //主项目编号不为空，当前为子项目
                if(xmxx.zxmbh==undefined||xmxx.zxmbh==''||xmxx.zxmbh==null){
                    if(xmxxbgxmxx != undefined && xmxxbgxmxx !='' && xmxxbgxmxx != null && xmxx.name.indexOf("-26")>-1){
                        let bgxmxxs=fcs.cqlQuery("xmxx",`select xmjl from bgxm where id='${xmxxbgxmxx}'`);
                        if(bgxmxxs && bgxmxxs[0]){
                            if(bgxmxxs[0].xmjl==undefined||bgxmxxs[0].xmjl==''||bgxmxxs[0].xmjl==null){
                                this.warnMsg("请先反馈部门经理任命BG项目的项目经理");
                                this.doCancel();
                                return false;
                            }
                            
                        }else{
                            this.warnMsg("查询BG项目失败，请联系管理员。");
                                this.doCancel();
                                return false;
                        }
                        
                    }

                }

                let tsxyfpxmid ="";
                if(xmxx.bxzfpbs==='1'){
                    tsxyfpxmid = xmid;
                }

                if(xmxx.ussrqrfs !='PPM' && xmxx.ussrqrfs !='SPM' && !xmxx.xmccrq ){
                    this.warnMsg("请先初始化项目计划");
                    this.doCancel();
                    return false;
                }
                
                if(xmxx.dqlcb==''||xmxx.dqlcb==null){
                    if(xmxx.xmlxx==null||xmxx.xmlxx==''){
                        this.warnMsg(`请先编辑项目，维护项目类型`);
                        return false;
                    }
                }

                if(xmxx.ymxzbs=='自动生成'){
                    if(xmxx.xmjlfyshr==null || xmxx.xmjlfyshr==''){
                        this.warnMsg(`项目一级费用审核人为空，请检查项目执行部门号是否正常，并反馈助理修改；`);
                        return false;
                        
                    }
                }

                let qzlcb=xmxx.dqlcb||'项目策划';
                let lcbsps=fcs.cqlQuery("lcbsp",`select * from lcbsp where xmxx='${xmid}' and qzlcb='${qzlcb}' and is_deleted=0`);
                if(lcbsps.length==0){
                    this.lcbsp.disabled=true;
                    this.changeItems((item,change)=>{
                        item.readonly=true;
                        if(item.field=="yhqzbg"){
                            item.show=false;
                            change.remove(item.field);
                        }
                        return false;
                    });
                    if(qzlcb=="最终验收"){
                        this.warnMsg("“项目关闭”里程碑翻牌系统自动处理，不允许手动提交！！！");
                    }else{
                        this.warnMsg(`未找到前置里程碑为${qzlcb}的数据`);
                    }
                    return 0;
                }

                let lcbsp=lcbsps[0];

                lcbsp.yhqzbg=null;
                lcbsp.zlypbfj=null;
                lcbsp.yhqzrq=null;

                lcbsp.tpqdbs=xmxx.tpqdbs=="1"?"已通过":"未通过";
                let xmzy=fco.open().select().from("xmzy").where(`xm='${xmid}' and dqlcb like '%${lcbsp.name}%' and is_deleted ='0' `).one();
                lcbsp.xmzhk=xmxx.xmzhkbl;
                lcbsp.hte=xmxx.hte;
                if(xmzy){
                    lcbsp.htydhk=xmzy.htydhk;
                    lcbsp.lcbyhk=xmzy.lcbyhk;
                    let htydhk=lcbsp.htydhk||"0";
                    htydhk=htydhk.replace("%","");
                    let lcbyhk=lcbsp.lcbyhk||"0";
                    lcbyhk=lcbyhk.replace("%","");
                    if(htydhk=="0"||lcbyhk=="100" || lcbyhk=="100.0" || lcbyhk=="100.00"|| lcbyhk=="100.000"|| lcbyhk=="100.0000"){
                        lcbsp.ishk="是";
                    }else{
                        lcbsp.ishk="否";
                    }
                }

                if(lcbsp.lcbfprq){
                    lcbsp.lcbfprq=this.dateFormat("yyyy-MM-dd",lcbsp.lcbfprq);
                    this.lcbsp.items.yhqzrq.dateoptions={
                        disabledDate(time) {
                            let before=new Date(lcbsp.lcbfprq);
                            let a = time.getTime() > Date.now() || time.getTime() < before || time.getTime() < before;

                            let date = new Date()
                            // 获取当前月份（0-11）
                            let month = date.getMonth();
                            // 获取当前年份
                            let year = date.getFullYear();
                            // 获取当月第一天
                            let firstDay = new Date(year, month, 1);
                            if(lcbsp.name=="系统投运" ){
                                let tpysbj =xmxx.tpysbj;
                                a = time.getTime() > Date.now() || time.getTime() < before || (time.getTime() < firstDay && tpysbj!='1' ) ;
                            }
                            
                            if(lcbsp.name=="最终验收" ){
                                let tpysbj =xmxx.tpysbj;
                                a = time.getTime() > Date.now() || time.getTime() < before || (time.getTime() < firstDay && tpysbj!='1' );
                            }


                            return a;
                        }
                    };

                    this.lcbsp.items.xmccrq.dateoptions={
                        disabledDate(time) {
                            let before=new Date(lcbsp.lcbfprq);
                            let a = time.getTime() > Date.now() || time.getTime() < before || time.getTime() < before;


                            return a;
                        }
                    };

                }
                //lcbsp.name="项目关闭";
                if(lcbsp.name=="项目启动"){
                    this.lcbsp.orders.push("tpqdbs");
                }

                if(lcbsp.name=="最终验收"){
                    // this.changeItems((item,change)=>{
                    //     if(item.field=="hte"){
                    //         item.show=true;
                    //         item.readonly=true;
                    //         change.after("yhqzrq",item.field);
                    //         return true;
                    //     }
                    //     return false;
                    // });
                    // let hte=lcbsp.hte;
                    // if(!hte){
                    //     hte=0;
                    // }
                    // if(hte*1>=500000){
                    //     this.changeItems((item,change)=>{
                    //         if(item.field=="yhgz"){
                    //             item.show=true;
                    //             item.readonly=false;
                    //             change.push(item.field);
                    //             return true;
                    //         }
                    //         return false;
                    //     });
                    //     lcbsp.yhgz='否';
                    // }
                }else if(lcbsp.name=="项目启动"||lcbsp.name=="项目出厂"){
                    this.changeItems((item,change)=>{
                        if(item.label=="验收单签字日期"){
                            item.show=false;
                            change.remove(item.field);
                            change.remove(item.field);
                        }else if(item.label=="验收单"){
                            item.show=false;
                            change.remove(item.field);
                        }

                        return false;
                    });
                    if(lcbsp.name=="项目出厂"){

                        this.changeItems((item,change)=>{
                            if(item.field=="spyy"){

                                // item.required=true;
                            }else if(item.field=="xmccrq"){
                                console.log(item.field+"=================");
                                item.show=true;
                                item.required=true;
                            }
                            this.lcbsp.orders.push("xmccrq");
                            console.log(item.field+"================="+item+"change="+change);
                            console.log(item);
                            change.before("zlypbfj","spyy");
                            return true;
                        });
                    }
                }
                lcbsp.xmdy=xmxx.name;
                lcbsp.whlx='正常';

                this.lcbsp.data=lcbsp;
                let validate=this.initValidate();
                let err=validate.tpqd({htydhk:lcbsp.htydhk,name:lcbsp.name,lcbyhk:lcbsp.lcbyhk,tpqdbs:xmxx.tpqdbs});
                if(err){
                    this.lcbsp.disabled=true;
                    this.warnMsg(err);
                    return ;
                }

                

                if(lcbsp.name=="系统投运" || lcbsp.name=="最终验收"){
                    let where="((wlsx='项目物料' and sl <>0 and (zjbm is null or zjbm='') and (kzear!='X' or kzear is null)   and wlbh !='D000000959'  and wlbh !='3200028137'  and wlbh !='3200028129') or (wlsx='非标整机' and (kzear!='X' or kzear is null) ) or (wlsx='分包' and sl<>0 and (kzear!='X' or kzear is null) ))" +
                        ` and xmxx='${xmid}' and is_deleted = '0' and xmxx !='${tsxyfpxmid}' `;
                    let pzgls=fco.open().select("*").from("pzgl")
                        .where(where)
                        .list();
                    if(pzgls.length>0){
                        this.lcbsp.disabled=true;
                        this.changeItems((item)=>{
                            item.readonly=true;
                            return false;
                        });
                        this.warnMsg("存在未出库物资，不允许翻牌！");
                        
                        let params="";
                        let path="";
                        if(location.hostname=="localhost"){
                            params+="?"
                        }else{
                            path="/#/injectionComponent?page=wfwwzcx&button=Home&";
                        }
                        params+=`&xmxx=${xmxx.id}&xmbh=${xmxx.name}`;
                        top.open(location.origin+path+params,"_blank");

                        this.doCancel();
                    }
                }


                if(lcbsp.name=="系统投运"){
                    //主项目编号不为空，当前为子项目
                    if(xmid){
                        //查主项目信息
                        let xmzterr="";
                        let parentlist=fco.open().select().from("xmxx").where(`zxmbh='${xmid}' and is_deleted ='0' and (djjd !='合同解除' or djjd is null)  `).list(); //
                        //主项目当前里程碑为空，提示主项目未启动
                        for (let parent of parentlist) {
                            if(parent != null && parent.dqlcb !='服务完成' && parent.dqlcb !='系统投运' && parent.dqlcb !='最终验收' && parent.dqlcb !='项目关闭' && parent.dqlcb !='质保完成'){
                                
                                xmzterr += "子项目" + parent.name + parent.post1 +"未投运，需投运后才能翻牌主项目！";
                            }
                        }
                        if(xmzterr!=""){
                            this.warnMsg(xmzterr);
                            this.doCancel();

                        }
                    }
                }

                if(lcbsp.name=="项目出厂" || lcbsp.name=="开箱验收"){



                    let where="((wlsx='项目物料' and sl <>0 and (zjbm is null or zjbm='') and wlbh !='9000000006'  and wlbh !='3200028137'  and wlbh !='3200028129' and wlbh !='3200053967'  and wlbh !='1200419778' and wlbh !='D000000959'   and (kzear!='X' or kzear is null) or (wlsx='非标整机' and (kzear!='X' or kzear is null) )))" +
                        ` and xmxx='${xmid}' and is_deleted = '0' and xmxx !='${tsxyfpxmid}' and (sl >0 or (sl = 0 and bgsl is not null and bgsl != 0) )`;
                    let pzgls=fco.open().select("*").from("pzgl")
                        .where(where)
                        .list();
                    if(pzgls.length>0){
                        this.lcbsp.disabled=true;
                        this.changeItems((item)=>{
                            item.readonly=true;
                            return false;
                        });
                        this.warnMsg("存在未出库物资，不允许翻牌！");

                        let params="";
                        let path="";
                        if(location.hostname=="localhost"){
                            params+="?"
                        }else{
                            path="/#/injectionComponent?page=wfwwzcx&button=Home&";
                        }
                        params+=`&xmxx=${xmxx.id}&xmbh=${xmxx.name}`;
                        top.open(location.origin+path+params,"_blank");
                        this.doCancel();

                    }
                    if(lcbsp.name=="项目出厂" ){
                        let fbwhere=`wlsx='分包' and sl <>0  and xmxx='${xmid}' and xmxx !='${tsxyfpxmid}' and is_deleted = '0' and (kzear is null or kzear!='X')  and (BANFN is null or BANFN='') and name not like '关联交易-分包料%'`;
                        let fbLsit=fco.open().select("id,name,fbjg,sl,banfn").from("pzgl")
                            .where(fbwhere)
                            .list();
                        if(fbLsit.length>0){
                            this.lcbsp.disabled=true;
                            this.changeItems((item)=>{
                                item.readonly=true;
                                return false;
                            });
                            let fbnr ="";
                            let xuhao = 1;
                            for(let fbobj of fbLsit){
                                let fbname = fbobj.name;
                                let fbjg = fbobj.fbjg;
                                let fbsl = fbobj.sl;
                                if(fbsl!=undefined && fbsl!=null && fbsl!=0 && fbsl!='0.00' && fbsl!='0.0'){
                                    fbnr+=xuhao+"、分包"+fbname+"(分包价格(不含税)："+fbjg+")未下达采购申请，";

                                }else{
                                    fbnr+=xuhao+"、分包"+fbname+"(分包价格(不含税)："+fbjg+")分包数量为0，请先删除再翻牌，";

                                }
                                
                                xuhao++;
                            }

                            this.warnMsg(fbnr + "，不允许翻牌！");
                            this.doCancel();
                            
                        }

                    }
                    if(lcbsp.name=="开箱验收" ){
                        let fbwhere=`wlsx='分包' and sl <>0  and xmxx='${xmid}' and xmxx !='${tsxyfpxmid}' and is_deleted = '0'  and (kzear is null or kzear!='X') and (cgddh is null or cgddh='')  and name not like '关联交易-分包料%' `;
                        let fbLsit=fco.open().select("id,name,fbjg,sl,banfn").from("pzgl")
                            .where(fbwhere)
                            .list();
                        if(fbLsit.length>0){
                            this.lcbsp.disabled=true;
                            this.changeItems((item)=>{
                                item.readonly=true;
                                return false;
                            });

                            let fbnr ="";
                            let xuhao = 1;
                            for(let fbobj of fbLsit){
                                let fbname = fbobj.name;
                                let fbjg = fbobj.fbjg;
                                let fbsl = fbobj.sl;
                                let fbbanfn = fbobj.banfn;
                                if(fbsl!=undefined && fbsl!=null && fbsl!=0 && fbsl!='0.00' && fbsl!='0.0'){
                                    fbnr+=xuhao+"、分包"+fbname+"(分包价格(不含税)："+fbjg+")、(采购申请号："+fbbanfn+")未生成采购订单，";

                                }else{ 
                                    fbnr+=xuhao+"、分包"+fbname+"(分包价格(不含税)："+fbjg+")分包数量为0，请先删除再翻牌，";
                                    
                                }
                                
                                xuhao++;
                            }
                            this.warnMsg(fbnr+"，不允许翻牌！");
                            this.doCancel();
                        }

                        let kxdwhere=` is_deleted = '0' and xm='${xmid}'  and ((recordtype='20245FD3097B1CEdiVt2' and ((status !='审核通过' and  status !='审批通过'  and status!='审批完成')  or status is null) ) or ( recordtype='202400A79596C34J07uG' and ZHYDZT='发货完成')) `;
                        let kxdLsit=fco.open().select("id").from("hyd")
                            .where(kxdwhere)
                            .list();
                        if(kxdLsit.length>0){
                            this.lcbsp.disabled=true;
                            this.changeItems((item)=>{
                                item.readonly=true;
                                return false;
                            });
                            let xuhao = 1;
                            let fbnr ="";
                            for(let kxdobj of kxdLsit){
                                let kxdbh = kxdobj.name;
                                    fbnr+=xuhao+"、开箱单"+kxdbh+"未完成审批；";

                                xuhao++;
                            }
                            this.warnMsg(fbnr+"不允许翻牌！");
                            this.doCancel();
                        }

                        //主项目编号不为空，当前为子项目
                        if(xmxx.vbukr=='1100' || xmxx.vbukr=='1200'){
                            //查主项目信息
                            let parentList=fco.open().select().from("xmxx").where(`zxmbh='${xmid}' and is_deleted ='0' and vbukr in ('1100','1200')  `).list();
                            if(parentList!=null){
                                for (let parent of parentList) {
                                    //主项目当前里程碑为空，提示主项目未启动
                                    if(parent != null && parent.dqlcb !='服务完成' && parent.dqlcb !='开箱验收'  && parent.dqlcb !='系统投运' && parent.dqlcb !='最终验收' && parent.dqlcb !='项目关闭' && parent.dqlcb !='质保完成'){
                                        let ts =  "子项目" + parent.name + parent.post1 +"未开箱，需开箱后才能翻牌主项目！";
                                        this.warnMsg(ts);
                                        this.doCancel();
                                    }
                                    
                                }
                                // let parent=parentList;
                                

                            }
                        }




                    }
                    
                    

                }
                let lcbNames=["项目出厂","系统联调","开箱验收","项目启动"];
                for(let lcb of lcbNames){
                    if(lcbsp.name==lcb){
                        this.changeItems((item,change)=>{
                            change.remove("zlypbfj");
                            return true;
                        });
                    }
                }

                let isLocked=lcbsp.isLocked=="true";
                if(isLocked){
                    this.lcbsp.disabled=true;
                    this.changeItems((item)=>{
                        item.readonly=true;
                        return false;
                    });
                    this.warnMsg("已发起审批，请在LTC主页->审批中心->我发起的项目中，撤回后重新发起！");
                }else{
                    this.lcbsp.disabled=lcbsp.spzt=="审批完成"||lcbsp.spzt=="审批中";
                    if(this.lcbsp.disabled){
                        this.warnMsg("审批状态为："+lcbsp.spzt+"，不允许重复提交审批！");
                    }else{
                        if(lcbsp.name=="质保完成"){
                            this.lcbsp.disabled=true;
                            this.changeItems((item)=>{
                                item.readonly=true;
                                return false;
                            });
                            this.warnMsg("质保完成，不允许手动翻牌！");
                        }


                        if( lcbsp.name == "项目关闭" && xmxxvbukr != '4300' ){
                          this.lcbsp.disabled=true;
                          this.changeItems((item)=>{
                            item.readonly=true;
                            return false;
                          });
                          this.warnMsg("项目关闭，请在OA进行里程碑翻牌申请！");
                        }

                    }
                }


            },
            downloadFile(fileId){
                fco.downloadFile(fileId);
            },
            validate(){
                let data=this.lcbsp.data;
                let orders=this.lcbsp.orders;
                let items=this.lcbsp.items;
                for(let f of orders){
                    let item=items[f];
                    if(item.required&&item.show){
                        let value=data[item.field]||"";
                        if(value==""){
                            this.myconsole().log("validate",f,item.label,data[item.field]);
                            return item.placeholder;
                        }
                    }
                }
                return "";
            },
            checkRunOrClose(){
                let open=fco.open();
                let xmxx=this.lcbsp.xmxx;
                let bcpflcb=this.lcbsp.data.name;
                if(bcpflcb=="项目启动"){
                    let zxmbh=xmxx.zxmbh;
                    //主项目编号不为空，当前为子项目
                    if(zxmbh){
                        //查主项目信息
                        let parent=open.select().from("xmxx").where(`id='${zxmbh}'`).one();
                        //主项目当前里程碑为空，提示主项目未启动
                        if(!parent.dqlcb){
                            return "当前项目不能启动，因为主项目未启动！";
                        }
                    }
                }

                if(bcpflcb=="系统投运"){
                    let xmId=xmxx.id;
                    //主项目编号不为空，当前为子项目
                    if(xmId){
                        //查主项目信息
                        let parentList=open.select().from("xmxx").where(`zxmbh='${xmId}' and is_deleted ='0' and (djjd !='合同解除' or djjd is null)  `).list();
                        if(parentList!=null){
                            for (let parent of parentList) {
                                //主项目当前里程碑为空，提示主项目未启动
                                if(parent != null && parent.dqlcb !='服务完成' && parent.dqlcb !='系统投运' && parent.dqlcb !='最终验收' && parent.dqlcb !='项目关闭' && parent.dqlcb !='质保完成'){
                                    return "子项目" + parent.name + parent.post1 +"未投运，需投运后才能翻牌主项目！";
                                }
                                
                            }
                            // let parent=parentList;
                            

                        }
                        
                    }
                }

                if(bcpflcb=="最终验收"){
                    let xmId=xmxx.id;
                    //主项目编号不为空，当前为子项目
                    if(xmId){
                        //查主项目信息
                        let parentList=open.select().from("xmxx").where(`zxmbh='${xmId}' and is_deleted ='0' and (djjd !='合同解除' or djjd is null)  `).list();
                        if(parentList!=null){
                            for (let parent of parentList) {
                                //主项目当前里程碑为空，提示主项目未启动
                        //主项目当前里程碑为空，提示主项目未启动
                                if(parent != null && parent.dqlcb !='服务完成' && parent.dqlcb !='系统投运' && parent.dqlcb !='最终验收' && parent.dqlcb !='项目关闭' && parent.dqlcb !='质保完成'){
                                    return "子项目" + parent.name + parent.post1 +"未“最终验收”翻牌，需验收后才能翻牌主项目！";
                                }
                            }
                        }
                    }
                }

                if(bcpflcb=="服务完成"){
                    let xmId=xmxx.id;
                    //主项目编号不为空，当前为子项目
                    if(xmId){
                        //查主项目信息
                        let parentList=open.select().from("xmxx").where(`zxmbh='${xmId}' and is_deleted ='0'`).list();
                        //主项目当前里程碑为空，提示主项目未启动
                        if(parentList!=null){
                            for (let parent of parentList) {
                                if(parent != null && parent.dqlcb !='服务完成'){
                                    return "子项目" + parent.name + parent.post1 +"未翻牌“服务完成”，需验翻牌后才能翻牌主项目！";
                                }
                            }
                        }
                    }
                }

                return "";
            },
            doApproval(){
                let errMsg=this.checkRunOrClose();
                if(errMsg!=""){
                    this.warnMsg(errMsg);
                    return false;
                }
                let fcs=this.changeFcs();
                errMsg=this.validate();
                if(errMsg!=""){
                    this.warnMsg(errMsg);
                    return false;
                }
                let data=this.lcbsp.data;
                //下标为月份，值为季度
                let jidu=[1,1,1,2,2,2,3,3,3,4,4,4];
                //获取服务器当前日期月份
                let times=fcs.cqlQuery("time","select now() as time");
                let str=this.dateFormat("yyyy-MM-dd",times[0].time);
                let m1=new Date(str).getMonth();
                data.whlx='正常';
                if(data.yhqzrq){
                    //获取签字日期月份
                    let m2=new Date(data.yhqzrq).getMonth();
                    if(m1!=m2){
                        data.whlx='跨月维护';
                        if(jidu[m1]!=jidu[m2]){
                            data.whlx='跨季维护';
                        }
                    }
                    data.yhqzrq=this.dateFormat("yyyy-MM-dd",data.yhqzrq);
                }
                if(this.doSave()){
                    //let map=fco.open().select().from("lcbsp").where(`id='${data.id}'`).one();
                    //let result=fco.callJava().class("LcpspUtils").method("approval").params().map(map).send();
                    let flag=fco.open().approval().recordId(data.id).fprId().submit();
                    if(flag){
                        this.successMsg("已提交审批");
                        this.lcbsp.loading=false;
                        fus.refreshList();
                        this.doCancel();
                    }else{
                        this.errorMsg(fco.message);
                    }
                }
            },
            doSave(){
                let fcs=this.changeFcs();
                let data=this.lcbsp.data;
                let update={id:data.id,yhqzrq:data.yhqzrq,yhqzbg:data.yhqzbg,spyy:data.spyy,zlypbfj:data.zlypbfj,
                    whlx:data.whlx,yhgz:data.yhgz,lastmodifybyid:this.lcbsp.userId,ishk:"是",hte:data.hte,xmccrq:data.xmccrq};
                let fields=["xmzhk","htydhk","lcbyhk","lcbfprq"];
                for(let f of fields){
                    if(data[f]){
                        update[f]=data[f];
                    }
                }
                this.lcbsp.loading=true;
                let result=fcs.update("lcbsp",[update]);
                return result.result;
            },
            doConfirm(){
                let errMsg=this.checkRunOrClose();
                if(errMsg!=""){
                    this.warnMsg(errMsg);
                    return false;
                }
                let fcs=this.changeFcs();
                let data=this.lcbsp.data;
                let update={id:data.id,whlx:'正常',spzt:"审批通过",lastmodifybyid:this.lcbsp.userId,ishk:"是",zlypbfj:data.zlypbfj};
                let fields=["xmzhk","htydhk","lcbyhk","lcbfprq"];
                for(let f of fields){
                    if(data[f]){
                        update[f]=data[f];
                    }
                }
                this.lcbsp.loading=true;
                let result=fcs.update("lcbsp",[update]);
                if(result.result){
                    let map=fco.open().select().from("lcbsp").where(`id='${data.id}'`).one();
                    result=fco.callJava().class("LcpspUtils").method("approval").params().map(map).send();
                    let xmid=this.lcbsp.detailId;
                    //同步钉盘1
                    let params={
                        lcb:data.name,
                        xmid,
                        folderName:"D03_QA文档",
                        fileIds:data.zlypbfj,
                    };
                    //同步钉盘2
                    fco.callJava().class("LcbspUtils2").method("fileSendToDing2").params().map(params).send();
                    if(result.result){
                        this.successMsg("确认成功！");
                        let lcbsps=fcs.cqlQuery("xmxx",`select name from xmxx where id='${xmid}' and dqlcb='项目启动'`);
                        if(lcbsps.length>0){
                            this.lcbsp.loading=false;
                            fus.refreshList();
                        }
                        this.doCancel();
                    }else{
                        this.errorMsg(result.returnInfo);
                    }
                }else {
                    this.errorMsg("确认失败："+result.returnInfo);
                }
            },
            showApproval(){
                let lcbsp=this.lcbsp;
                return lcbsp.data.name!='项目启动';
            },
            showConfirm(){
                let lcbsp=this.lcbsp;
                return lcbsp.data.name=='项目启动';
            },
            doCancel(){
                fus.closeDialog("里程碑审批")
            },
            hideClose(){
                fus.hideClose("里程碑审批");
            },
            reload(){
                let location=top.location;
                if(location.hostname=='localhost'){
                    let url=location.href;
                    let params=fus.getParameters(url);
                    if(params.xmid){
                        this.lcbsp.detailId=params.xmid;
                    }
                    if(params.userid){
                        this.lcbsp.userId=params.userid;
                    }
                }
            },
            dateFormat(format="yyyy-MM-dd HH:mm:ss",dateStr=""){
                return fus.dateFormat(format,dateStr);
            },
            warnMsg(msg){
                this.$message({
                    message: msg,
                    type: 'warning',
                    offset:50
                });
            },
            successMsg(msg){
                this.$message({
                    message: msg,
                    type: 'success',
                    offset:50
                });
            },
            errorMsg(msg){
                this.$message({
                    message: msg,
                    type: 'error',
                    offset:50
                });
            },
            myconsole() {
                if (fus.isLocal()) {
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
    .lcbsp {
        height: 100%;
        width: 100%;
        padding: 10px 20px !important;
        margin: auto;
    }
    .lcbsp,.lcbsp *{
        -webkit-box-sizing: border-box;
        -moz-box-sizing: border-box;
        box-sizing: border-box;
    }
</style>
