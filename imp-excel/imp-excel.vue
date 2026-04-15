<template>
    <div style="width:98%;margin:auto;">
        <sqlUtils
                :username="step.sql.username"
                :password="step.sql.password"
                :load="step.sql.load"
                :execute="step.sql.execute"
                :dataVar="step.sql.dataVar"
                :help="false"
                :showLog="false"
                @executed="executed"
                @authListener="authListener"
                @executeError="executeError"
        >aaa</sqlUtils>
        <div>
            <el-steps :active="step.active" finish-status="success">
                <el-step title="选择对象"></el-step>
                <el-step title="导出模板"></el-step>
                <el-step title="导入数据"></el-step>
            </el-steps>
        </div>
        <div v-show="step.active==0">
            <el-tabs>
                <el-tab-pane label="当前对象">
                    <el-card shadow="always">
                        <el-row>
                            <el-col :span="4" v-for="(obj,index) in step.object.current" :key="index">
                                <el-radio v-model="step.object.selected" :label="obj.schemetableName" >{{obj.label}}</el-radio>
                            </el-col>
                        </el-row>
                        <el-empty v-if="step.object.current.length==0" description="当前页面未检测到对象"></el-empty>
                    </el-card>
                    <br/>
                </el-tab-pane>
                <el-tab-pane label="标准对象">
                    <el-card shadow="always">
                        <el-row>
                            <el-col :span="4" v-for="(obj,index) in step.object.standard" :key="index">
                                <el-radio v-model="step.object.selected" :label="obj.schemetableName" >{{obj.label}}</el-radio>
                            </el-col>
                        </el-row>
                    </el-card>
                    <br/>
                </el-tab-pane>
                <el-tab-pane label="自定义对象">
                    <el-card shadow="always">
                        <el-row>
                            <el-col :span="4" v-for="(obj,index) in step.object.custom" :key="index">
                                <el-radio v-model="step.object.selected" :label="obj.schemetableName" >{{obj.label}}</el-radio>
                            </el-col>
                        </el-row>
                    </el-card>
                    <br/>
                </el-tab-pane>
            </el-tabs>
        </div>
        <div v-show="step.active==1" >
            <el-tabs v-model="step.field.tabName">
                <el-tab-pane label="选择表头" name="fieldTab1">
                    <el-card shadow="always">
                        <el-transfer
                                v-model="step.field.selected"
                                :data="step.field.allField"
                                :props="step.field.props"
                                :titles="['待选', '已选']"
                                filterable
                                :filter-method="filterField"
                                target-order="push"
                                @change="changeField"
                        ></el-transfer>
                    </el-card>
                    <br/>
                </el-tab-pane>
                <el-tab-pane label="调整顺序" name="fieldTab2">
                    <el-row :gutter="10">
                        <el-col :span="6">
                            <el-card shadow="always">
                                <div slot="header">拖动调整表头顺序</div>
                                <el-row>
                                    <el-col :span="18">
                                        <ol>
                                            <li
                                                    style="padding: 10px;"
                                                    v-for="(obj,index) in step.field.selected"
                                                    :key="index"
                                                    draggable="true"
                                                    @dragstart="dragHeader(obj);"
                                                    @dragover="allowDrop"
                                                    @drop="dropHeader(obj,$event);"
                                                    @click="selectHeader(index);"
                                                    :title="obj+index"
                                                    :ref="'header'+index"
                                            >{{getField(obj).labelName}}</li>
                                        </ol>
                                        <el-empty v-if="step.field.selected.length==0" description="暂未选择表头"></el-empty>
                                    </el-col>
                                    <el-col :span="6" style="text-align: center;">
                                        <ul class="orderBtn">
                                            <li><el-button icon="el-icon-download" class="topBtn" circle @click="orderTop"></el-button></li>
                                            <li><el-button icon="el-icon-top" circle @click="orderUp"></el-button></li>
                                            <li><el-button icon="el-icon-bottom" circle @click="orderDown"></el-button></li>
                                            <li><el-button icon="el-icon-download" circle @click="orderBottom"></el-button></li>
                                        </ul>
                                    </el-col>
                                </el-row>
                            </el-card>
                        </el-col>
                        <el-col :span="18">
                            <el-card shadow="always">
                                <div slot="header">表格示例预览</div>
                                <el-row>
                                    <el-col :span="24" style="overflow: auto;">
                                        <table class="headerPreview" ref="headerPreview">
                                            <thead>
                                            <tr>
                                                <th v-for="(obj,index) in step.field.selected" :key="index">{{getField(obj).labelName}}</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            <tr v-for="tr in 7" :key="tr">
                                                <td v-for="td in step.field.selected" :key="td">{{getField(td).labelName+tr}}</td>
                                            </tr>
                                            </tbody>
                                        </table>
                                    </el-col>
                                </el-row>
                                <el-empty v-if="step.field.selected.length==0" description="暂无表格示例"></el-empty>
                            </el-card>
                        </el-col>
                    </el-row>
                    <br/>
                </el-tab-pane>
            </el-tabs>
        </div>
        <div v-show="step.active==2">
            <el-card shadow="always">
                <el-row :gutter="5">
                    <el-col :span="8">
                        <el-upload
                                ref="excel"
                                drag
                                :auto-upload="false"
                                v-loading="step.imp.loading"
                                accept=".xls,.xlsx"
                                :on-change="checkFile"
                                :limit="1"
                                action="#"
                        >
                            <i class="el-icon-upload"></i>
                            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                            <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div>
                        </el-upload>
                    </el-col>
                    <el-col :span="8">
                        <el-timeline>
                            <el-timeline-item
                                    v-for="(activity, index) in step.imp.timeline1"
                                    :key="index"
                                    :icon="activity.icon"
                                    :type="activity.type"
                                    size="large"
                                    :timestamp="activity.timestamp">
                                {{activity.content}}
                            </el-timeline-item>
                        </el-timeline>
                    </el-col>
                    <el-col :span="8">
                        <el-timeline>
                            <el-timeline-item
                                    v-for="(activity, index) in step.imp.timeline2"
                                    :key="index"
                                    :icon="activity.icon"
                                    :type="activity.type"
                                    size="large"
                                    :timestamp="activity.timestamp">
                                {{activity.content}}
                            </el-timeline-item>
                        </el-timeline>
                    </el-col>
                </el-row>

            </el-card>
        </div>
        <div v-show="step.active==3">
            <el-result icon="success" title="导入成功" subTitle="是否需要重新导入？">
            </el-result>
        </div>
        <div class="btnBar">
            <el-button type="primary" v-if="step.active!=0&&step.active!=3" @click="prevStep" :disabled="step.imp.loading">上一步</el-button>
            <el-button
                    type="success"
                    v-if="step.active==1"
                    @click="doExp"
                    :disabled="step.field.selected.length==0"
            >导出</el-button>
            <el-button type="success" v-if="step.active==2" @click="doImp" :disabled="step.imp.disabled">导入</el-button>
            <el-button type="danger" v-if="step.active==3" @click="reImp" >重新导入</el-button>
            <el-button type="primary" v-if="step.active!=2&&step.active!=3" @click="nextStep">下一步</el-button>
        </div>
    </div>
</template>

<script>
    import axios from "../utils/http";
    import XLSX from "xlsx";
    import sqlUtils from "./sqlUtils"

    export default {
        name: "importExcel",
        components:{sqlUtils},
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
                showLog:false,
                fullscreenLoading: false,
                componentInfo: {
                    component: "imp-excel",
                    // 按钮
                    compName: "excel导入",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "用excel导入数据",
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
            self.myconsole().log(res)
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
                step: {
                    active: 0,
                    sql:{
                        username:"lijun1@cloudcc.com",
                        password:"cloudcc2022",
                        load:false,
                        execute:{
                            type:"cqlQuery",
                            table:"",
                            data:""
                        },
                        dataVar:"standard"
                    },
                    object: {
                        selected: "mytable",
                        current:[
                            {label:"当前示例",schemetableName:"mytable"}
                        ],
                        standard:[
                            {label:"标准对象1",schemetableName:"standard1"},
                            {label:"标准对象2",schemetableName:"standard2"},
                        ],
                        standardRow:1,
                        custom:[
                            {label:"自定义对象1",schemetableName:"custom1"},
                            {label:"自定义对象2",schemetableName:"custom2"},
                        ],
                        customRow:1,
                        tables:{}
                    },
                    field:{
                        tabName:"fieldTab1",
                        allField:[
                            {
                                schemefieldName:"id",
                                labelName:"id"
                            },
                            {
                                schemefieldName:"name",
                                labelName:"名称"
                            },
                            {
                                schemefieldName:"price",
                                labelName:"价格"
                            },
                            {
                                schemefieldName:"unit",
                                labelName:"单位"
                            },
                            {
                                schemefieldName:"count",
                                labelName:"数量"
                            },
                            {
                                schemefieldName:"used",
                                labelName:"作用"
                            }
                        ],
                        props:{
                            key:"schemefieldName",
                            label:"labelName"
                        },
                        selected:["name"],
                        source:null,
                        order:-1,
                    },
                    imp:{
                        disabled:true,
                        loading:false,
                        data:{},
                        timeline1:[],
                        timeline2:[]
                    }
                }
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
            this.myconsole().log("imp created...");
        },
        mounted() {
            if (this.$Components.get("editMode") == "edit") {
                // 编辑模式不触发
                return;
            }
            let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
            myMounted(this);
            this.myconsole().log("imp mounted...");
        },
        destroyed() {
            let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
            myDestroyed(this);
        },
        watch:{
            "step.object.selected":{
                handler(){
                    this.queryFields();
                },
                immediate:true,
                deep:true
            }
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
            prevStep(){
                this.step.active--;
            },
            nextStep(){
                this.step.active++;
            },
            getTableName(){
                let table=this.step.object.selected;
                let current=this.step.object.current;
                let standard=this.step.object.standard;
                let custom=this.step.object.custom;
                for(let s in current){
                    if(table==current[s].schemetableName){
                        return current[s].label;
                    }
                }
                for(let s in standard){
                    if(table==standard[s].schemetableName){
                        return standard[s].label;
                    }
                }
                for(let s in custom){
                    if(table==custom[s].schemetableName){
                        return custom[s].label;
                    }
                }
                return "模板";
            },
            doExp(){
                let table=this.$refs.headerPreview;
                let str1="<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>";
                let sheetName=this.getTableName()+"模板";
                let str2="</x:Name><x:WorksheetOptions><x:Print><x:ValidPrinterInfo /></x:Print></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->";
                let html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel">
                    <head>${str1}${sheetName}${str2}</head>
                    <body>${table.outerHTML}</body>
                    </html>`;
                // 实例化一个Blob对象，其构造函数的第一个参数是包含文件内容的数组，第二个参数是包含文件类型属性的对象
                // 利用URL.createObjectURL()方法为a元素生成blob URL
                location.href = URL.createObjectURL(new Blob([html], { type: "application/vnd.ms-excel" }));
            },
            post(method,params){
                let url=this.step.imp.url;
                let data={
                    className:'ImportExcel',
                    methodName:method,
                    params:params
                };
                return new Promise((ok,lost)=>{
                    window.$CCDK.CCHttp.post(url,data)
                    .then(
                        (res) => {
                            let data=res.data;
                            if(data.ok){
                                ok(data.data);
                            }else{
                                lost(data.msg);
                            }
                        },
                        (err) => {
                            this.fullscreenLoading = false;
                            lost(err);
                        }
                    )
                    .catch((error) => {
                        this.fullscreenLoading = false;
                        lost(error);
                    });
                });
            },
            getFieldByHeader(header){
                let fields=this.step.field.allField;
                for(let f in fields){
                    let field=fields[f];
                    if(field.labelName==header){
                        return field.schemefieldName;
                    }
                }
                return header;
            },
            doImp(){
                let data=this.step.imp.data;
                this.step.imp.timeline2=[];
                this.timeDoing("开始转换数据",2);
                let tableName=this.step.object.selected;
                let list=[];
                let rows=data.sheet;
                for(let r in rows){
                    let row=rows[r];
                    let obj={};
                    for(let key in row){
                        let field=this.getFieldByHeader(key);
                        obj[field]=row[key];
                    }
                    list.push(obj);
                }
                this.timeSuccess("数据转换成功",2);
                this.timeDoing("开始导入数据",2);
                this.step.sql.dataVar="insert";
                this.step.sql.execute={
                    type:"insert",
                    table:tableName,
                    data:JSON.stringify(list)
                };
                this.step.sql.load=true;
            },
            reImp(){
                this.step.active=0;
                this.clearTimeline();
            },
            filterField(key,item){
                return item.labelName.indexOf(key)>-1;
            },
            getField(key){
                let all=this.step.field.allField;
                for(let i in all){
                    if(key==all[i].schemefieldName){
                        return all[i];
                    }
                }
                return {schemefieldName:"",label:""};
            },
            changeField(){
                this.step.field.order=-1;
            },
            dragHeader(field){
                this.step.field.source=field;
            },
            dropHeader(field,e){
                e.preventDefault();
                let header=this.step.field.selected;
                let a=this.step.field.source;
                let b=field;
                let s=header.indexOf(a);
                let t=header.indexOf(b);
                header[s]=b;
                header[t]=a;
                this.$forceUpdate();
            },
            allowDrop(e){
                e.preventDefault();
            },
            selectHeader(i){
                let selected=this.step.field.selected;
                let className=this.$refs['header'+i][0].className;
                for(let n in selected){
                    this.$refs['header'+n][0].className="";
                }
                if(className==""){
                    this.$refs['header'+i][0].className="selectHeader";
                    this.step.field.order=i;
                }else{
                    this.step.field.order=-1;
                }
            },
            orderTop(){
                let selected=this.step.field.selected;
                let order=this.step.field.order;
                if(order!=-1){
                    let arr=[selected[order]];
                    for(let i=0;i<selected.length;i++){
                        if(i!=order){
                            arr.push(selected[i]);
                        }
                    }
                    this.step.field.selected=arr;
                    this.step.field.order=0;
                    this.selectHeader(this.step.field.order);
                }
            },
            orderBottom(){
                let selected=this.step.field.selected;
                let order=this.step.field.order;
                if(order!=-1){
                    let arr=[];
                    for(let i=0;i<selected.length;i++){
                        if(i!=order){
                            arr.push(selected[i]);
                        }
                    }
                    arr.push(selected[order]);
                    this.step.field.selected=arr;
                    this.step.field.order=selected.length-1;
                    this.selectHeader(this.step.field.order);
                }
            },
            orderUp(){
                let selected=this.step.field.selected;
                let order=this.step.field.order;
                if(order!=-1){
                    let a=selected[order];
                    let up=order-1;
                    if(up>-1){
                        let b=selected[up];
                        selected[order]=b;
                        selected[up]=a;
                        this.step.field.order=up;
                        this.selectHeader(this.step.field.order);
                        this.$forceUpdate();
                    }
                }
            },
            orderDown(){
                let selected=this.step.field.selected;
                let order=this.step.field.order;
                if(order!=-1){
                    let a=selected[order];
                    let down=order+1;
                    if(down!=selected.length){
                        let b=selected[down];
                        selected[order]=b;
                        selected[down]=a;
                        this.step.field.order=down;
                        this.selectHeader(this.step.field.order);
                        this.$forceUpdate();
                    }
                }
            },
            checkFile(file){
                this.step.imp.loading=true;
                this.clearTimeline();
                let fields=this.step.field.allField;
                this.excelToJson(file).then(res=>{
                    if (res && res.length > 0) {
                        this.timeDoing("开始检查表头",1);
                        this.myconsole().log(res);
                        let data0=res[0].sheet[0];
                        let different=true;
                        for(let header in data0){
                           for(let f in fields){
                               if(header==fields[f].labelName){
                                   different=false;
                               }
                           }
                           if(different){
                               this.timeFaild(`表头【${header}】不存在，请重新导出模板或重新选择文件`,1);
                               return;
                           }
                        }
                        this.timeSuccess("数据结构检查通过",1);
                        this.step.imp.disabled=false;
                        this.step.imp.data=res[0];
                    }
                });
            },
            excelToJson(file){
                this.timeDoing("开始解析数据",1);
                let vue=this;
                return new Promise(function (resolve) {
                    const reader = new FileReader()
                    reader.onload = function (e) {
                        const data = e.target.result
                        try {
                            this.wb = XLSX.read(data, {
                                type: 'binary'
                            })
                            const result = [];
                            this.wb.SheetNames.forEach((sheetName) => {
                                result.push({
                                    sheetName: sheetName,
                                    sheet: XLSX.utils.sheet_to_json(this.wb.Sheets[sheetName])
                                })
                            });
                            vue.timeSuccess("数据解析成功",1);
                            resolve(result)
                        } catch (e) {
                            console.error(e);
                            vue.timeFaild("数据解析失败",1);
                        }

                    }
                    reader.readAsBinaryString(file.raw)
                });
            },
            clearTimeline(){
                this.step.imp.timeline1=[];
                this.step.imp.timeline2=[];
            },
            timeDoing(text,n){
                let time={content:text};
                time.type="primary";
                time.icon="el-icon-more";
                time.timestamp=this.nowTime();
                this.step.imp['timeline'+n].push(time);
            },
            timeSuccess(text,n){
                let time={content:text};
                time.type="success";
                time.icon="el-icon-check";
                time.timestamp=this.nowTime();
                this.step.imp['timeline'+n].push(time);
            },
            timeFaild(text,n){
                let time={content:text};
                time.type="danger";
                time.icon="el-icon-close";
                time.timestamp=this.nowTime();
                this.step.imp.loading=false;
                this.$refs.excel.clearFiles();
                this.step.imp['timeline'+n].push(time);
            },
            nowTime(){
                let date=new Date();
                let times=[
                    [date.getFullYear(),date.getMonth()+1,date.getDate()],
                    [date.getHours(),date.getMinutes(),date.getSeconds()]
                ];
                let now="";
                let a="-";
                for(let i in times){
                    let time=times[i];
                    for(let j in time){
                        let t=time[j];
                        if(j!=0){
                            now+=a;
                        }
                        if(t<10){
                            now+="0";
                        }
                        now+=t;
                    }
                    if(i==0){
                        now+=" ";
                        a=":";
                    }
                }
                now+="."+date.getMilliseconds();
                return now;
            },
            executed(data,dataVar){
                this.step.sql.load=false;
                this.myconsole().log("executed",dataVar);
                if(!dataVar.startsWith("allField")){
                    this.setTables(data.data);
                }
                if(dataVar=="current"){
                    this.step.object.current=data.data;
                    this.queryStandard();
                }else if(dataVar=="standard"){
                    this.step.object.standard=data.data;
                    this.queryCustom();
                }else if(dataVar=="custom"){
                    this.step.object.custom=data.data;
                }else if(dataVar.startsWith("allField")){
                    let tableName=dataVar.replace("allField_","");
                    let fields=data.data;
                    for(let f in fields){
                        if(fields[f].schemefieldName=="name"){
                            fields[f].disabled=true;
                        }
                    }
                    this.step.object.tables[tableName].fields=fields;
                    this.step.field.allField=fields;
                }else if(dataVar=="insert"){
                    this.timeSuccess("导入成功",2);
                    this.step.active++;
                    this.myconsole().log(dataVar,data.data);
                }
            },
            executeError(err,dataVar){
                this.myconsole().log(err);
                if(dataVar=="insert"){
                    let msg=err.returnInfo||err.message||"导入失败";
                    this.timeFaild(msg,2);
                }
            },
            queryCurrent(){
                let url=window.location.href;
                let arr=url.split("/");
                let current=null;
                for(let a in arr){
                    if("table"==arr[a]){
                        current=arr[a+1];
                        break;
                    }
                }
                if(current!=null){
                    this.step.sql.dataVar="current";
                    this.step.sql.execute.data=`select id,schemetable_name,label from TP_SYS_OBJECT where schemetable_name='${current}'`;
                    this.step.sql.execute.type="cqlQuery";
                    this.step.sql.load=true;
                }
                return current;
            },
            queryStandard(){
                this.step.sql.dataVar="standard";
                let notCurrent="";
                let current=this.step.object.current;
                if(current.length>0){
                    notCurrent=` and schemetable_name!='${current[0].schemetableName}' `;
                }
                this.myconsole().log("queryStandard",notCurrent);
                this.step.sql.execute
                    .data=`select id,schemetable_name,label from TP_SYS_OBJECT where is_deleted=0 and iscustom=0 ${notCurrent} order by createdate desc`;
                this.step.sql.execute.type="cqlQuery";
                setTimeout(()=>{
                    this.step.sql.load=true;
                },1000);
            },
            queryCustom(){
                this.step.sql.dataVar="custom";
                let notCurrent="";
                let current=this.step.object.current;
                if(current.length>0){
                    notCurrent=` and schemetable_name!='${current[0].schemetableName}' `;
                }
                this.myconsole().log("queryCustom",notCurrent);
                this.step.sql.execute
                    .data=`select id,schemetable_name,label from TP_SYS_OBJECT where is_deleted=0 and iscustom=1 ${notCurrent} order by createdate desc`;
                this.step.sql.execute.type="cqlQuery";
                setTimeout(()=>{
                    this.step.sql.load=true;
                },1000);
            },
            setTables(arr){
                for(let i in arr){
                    let table=arr[i];
                    this.step.object.tables[table.schemetableName]={id:table.id,fields:[]};
                }
            },
            queryFields(){
                let tableName=this.step.object.selected;
                this.step.sql.dataVar="allField_"+tableName;
                let obj=this.step.object.tables[tableName];
                this.myconsole().log("queryFields",obj);
                if(obj){
                    if(obj.fields.length==0){
                        this.step.sql.execute.data="select t1.schemefield_name,t2.label_name from  " +
                            "TP_SYS_SCHEMETABLE t1,tp_sys_multi_lang t2  where t1.schemetable_id  = '" + obj.id + "' " +
                            "and t2.relation_id = t1.id and t2.type='field' and country='zh' " +
                            "order by t1.schemefield_name<>'id',t1.schemefield_name<>'name',t1.iscustom<>1,t1.createdate";
                        this.step.sql.execute.type="cqlQuery";
                        this.step.sql.load=true;
                    }else{
                        this.step.field.allField=obj.fields;
                    }
                    this.step.field.tabName="fieldTab1";
                    this.step.field.selected=["name"];
                }
            },
            authListener(state,err){
                this.myconsole().log(state,err)
                if(state==2){
                    let current=this.queryCurrent();
                    if(current==null){
                        this.step.object.current=[];
                        this.queryStandard();
                    }
                }
            },
            insertData(){

            },
            myconsole(){
                if(this.showLog){
                    return console;
                }
                return {log:()=>{}};
            },
            //自定义方法结束
        },
    };
</script>
<style>
    .btnBar{
        text-align: center;
        padding: 2em 0 1em 0;
    }
    .headerPreview{
        border-collapse: collapse;
    }
    .headerPreview th,.headerPreview td{
        border: 1px solid #cccccc;
        padding: 5px;
    }
    ol li:hover{
        background-color: #eeeedd;
    }
    .orderBtn li{
        list-style: none;
    }
    .topBtn{
        transform: rotate(180deg);
    }
    .selectHeader{
        background-color: #ddddaa;
    }
</style>
