<template>
    <div class="bgcx" v-loading="bgcx.loading">
        <el-row>
            <el-col>
                <el-tabs v-model="bgcx.tab">
                    <el-tab-pane label="基本信息" name="base" class="dataBox">
                        <data-edit
                                :items="bgcx.base.items"
                                :length="bgcx.base.length"
                                :span="bgcx.base.span"
                                :data="bgcx.base.data"
                                :upload="getUploadParams"
                                @download="downloadFile"
                                :list-file="listFile"
                        ></data-edit>
                    </el-tab-pane>
                    <el-tab-pane v-for="(name,index) in bgcx.listTabs"
                                 :key="index"
                                 :label="bgcx[name].label"
                                 :name="name"
                                 class="dataBox"
                    >
                        <el-row>
                            <el-col>
                                <el-table
                                        :data="bgcx[name].data"
                                        :size="bgcx.size.table"
                                        height="300px"
                                        border
                                        stripe
                                >
                                    <el-table-column
                                            width="80"
                                    >
                                        <template slot="header">
                                            <div class="center">
                                                操作
                                                <i class="el-icon-circle-plus addBtn"
                                                   @click="addBgmx(name);"
                                                   :title="bgcx[name].button"
                                                ></i>
                                            </div>
                                        </template>
                                        <template slot-scope="scope">
                                            <div class="center">
                                                <el-link
                                                        :underline="false"
                                                        type="primary"
                                                        @click="removeBgmx(scope.$index,name);"
                                                >删除</el-link>
                                            </div>
                                        </template>
                                    </el-table-column>
                                    <el-table-column
                                            v-for="(header,index) in bgcx[name].header"
                                            :key="index"
                                            :width="header.width"
                                    >
                                        <template slot="header">
                                            <div class="center">
                                                <span v-if="header.required" class="star">*</span>
                                                {{header.label}}
                                            </div>
                                        </template>
                                        <template slot-scope="scope">
                                        <el-select v-if="isSelect(header,scope.row) && header.field != 'cpx'"
                                                       v-model="scope.row[header.field]"
                                                       size="small"
                                                       
                                            >
                                                <el-option v-for="(item,index) in header.options"
                                                           :key="index"
                                                           :label="item"
                                                           :value="item"
                                                ></el-option>
                                            </el-select>
                                            <el-select v-else-if="isSelect(header,scope.row) && header.field == 'cpx'"
                                                       v-model="scope.row[header.field]"
                                                       size="small"   
                                                       @change="calcBgjg()"
                                            >
                                                <el-option v-for="(item,index) in cpxOptions(scope.row)"
                                                           :key="index"
                                                           :label="item"
                                                           :value="item"
                                                ></el-option>
                                            </el-select>
                                            <el-autocomplete v-else-if="isSearch(header,scope.row)"
                                                             v-model="scope.row[header.field]"
                                                             :size="bgcx.size.input"
                                                             :fetch-suggestions="((q,c)=>querySearch(q,c,name,header))"
                                                             :placeholder="header.placeholder"
                                                             @select="((item)=>searchSelect(item,scope.$index,name,header))"
                                                             popper-class="searchList"
                                                             @blur="dataBlur(scope.row,name,header);"
                                            >
                                                <i slot="suffix"
                                                   class="el-icon-search"
                                                   style="margin-top:10px;cursor:pointer;"
                                                   @click="showSearch(scope.$index,name,header);"
                                                ></i>
                                                <template slot-scope="{ item }">
                                                    <div>{{item.option.text}}</div>
                                                </template>
                                            </el-autocomplete>
                                            <el-input v-else
                                                      v-model="scope.row[header.field]"
                                                      :size="bgcx.size.input"
                                                      :disabled="isDisabled(header,scope.row)"
                                                      :readonly="isDisabled(header,scope.row)"
                                                      :type="inputType(header,scope.row)"
                                                      :clearable="header.type!='number'"
                                                      @input="dataInput(scope.row,name,header);"
                                            ></el-input>
                                        </template>
                                    </el-table-column>
                                </el-table>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="18" class="mxBtns">
                                <el-button type="primary"
                                           :size="bgcx.size.button"
                                           @click="addBgmx(name);"
                                           :loading="bgcx.loading"
                                           icon="el-icon-circle-plus-outline"
                                >{{bgcx[name].button}}</el-button>
                                <el-button type="primary"
                                           @click="addFykfy"
                                           :size="bgcx.size.button"
                                           :loading="bgcx.loading"
                                           icon="el-icon-circle-plus-outline"
                                           v-if="name=='bgfy'"
                                >增加费用库费用</el-button>
                                <el-button type="success"
                                           @click="addXmwl"
                                           :size="bgcx.size.button"
                                           :loading="bgcx.loading"
                                           icon="el-icon-document-add"
                                           v-if="showBtn(name)"
                                >新增物料库物料</el-button>
                                <el-button type="warning"
                                           @click="addFb"
                                           :size="bgcx.size.button"
                                           :loading="bgcx.loading"
                                           icon="el-icon-folder-add"
                                           v-if="showBtn(name)"
                                >新增分包</el-button>
                                <el-button type="primary"
                                           @click="showImp"
                                           :size="bgcx.size.button"
                                           :loading="bgcx.loading"
                                           icon="el-icon-document"
                                >导入物料</el-button>
                            </el-col>
                        </el-row>
                    </el-tab-pane>
                </el-tabs>
            </el-col>
            <el-col class="btnsBox">
                <el-link :underline="false" style="padding:0 1em;">
                    变更结果：{{bgcx.bgjg}}
                </el-link>
                <el-button
                        :size="bgcx.size.button"
                        style="margin: 1em;"
                        @click="doCancel"
                >取消</el-button>
                <el-button
                        type="primary"
                        :size="bgcx.size.button"
                        :loading="bgcx.loading"
                        style="margin: 1em;"
                        icon="el-icon-s-check"
                        @click="doApproval"
                        :disabled="isButtonDisabled"
                >提交审批</el-button>
            </el-col>
        </el-row>
        <select-dialog :show="bgcx.select.show"
                       :title="bgcx.select.title"
                       :search="loadSelect"
                       :header="bgcx.select.header"
                       :single="bgcx.select.single"
                       @confirm="setSelect"
                       @close="closeSelect"
        >
        </select-dialog>
        <el-dialog v-loading="bgcx.fb.loading"
                   :title="bgcx.fb.label"
                   :visible.sync="bgcx.fb.show"
                   width="60vw"
                   top="5vh"
                   :close-on-click-modal="false"
                   :modal="true"
                   append-to-body
        >
            <div style="width:98%;margin: auto;">
                <data-edit name="fb"
                           :items="bgcx.fb.items"
                           :length="bgcx.fb.length"
                           :span="bgcx.fb.span"
                           :data="bgcx.fb.data"
                           :upload="getUploadParams"
                           @download="downloadFile"
                           @data-change="dataChange"
                           :list-file="listFile"
                ></data-edit>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="bgcx.fb.show=false" :size="bgcx.size.button">取消</el-button>
                <el-button type="primary"
                           @click="createFb"
                           :size="bgcx.size.button"
                >新增</el-button>
            </span>
        </el-dialog>
        <el-dialog title="导入物料"
                   :visible.sync="bgcx.bgwl.excel.show"
                   width="60vw"
                   top="10vh"
                   :close-on-click-modal="false"
                   :modal="true"
                   append-to-body
        >
            <el-row>
                <el-col>
                    <el-upload :auto-upload="false"
                               accept=".xls,.xlsx"
                               :on-change="readExcel"
                               :show-file-list="false"
                               action="#"
                    >
                        <el-button type="primary"
                                   :size="bgcx.size.button"
                                   @click="downTemp"
                                   style="margin-left:2em;"
                        >下载模板</el-button>
                        <template slot="trigger">
                            <el-button type="success"
                                       :size="bgcx.size.button"
                            >
                                选择Excel文件
                            </el-button>
                        </template>
                    </el-upload>
                </el-col>
                <el-col>
                    <el-progress style="width:100%;"
                                 :percentage="bgcx.bgwl.excel.data.percent.value"
                    ></el-progress>
                    {{bgcx.bgwl.excel.data.percent.text}}
                </el-col>
                <el-col style="height: 30vh;overflow: auto;">
                    <ol>
                        <li v-for="(error,index) in bgcx.bgwl.excel.errors"
                            :key="index"
                        >
                            <el-link :underline="false" type="danger">{{error}}</el-link>
                        </li>
                    </ol>
                </el-col>
            </el-row>
            <span slot="footer" class="dialog-footer">
                <el-button @click="bgcx.bgwl.excel.show=false" :size="bgcx.size.button">取消</el-button>
                <el-button type="primary"
                           @click="impBgwl"
                           :size="bgcx.size.button"
                >确定</el-button>
            </span>
        </el-dialog>
        <slot :data="bgcx"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import dataEdit from "../../utils/common/dataEdit.vue";
    import selectDialog from "../../utils/common/selectDialog.vue";

    export default {
        name: "bgcx",
        components: {
            dataEdit,
            selectDialog,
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
                console:{
                    log(){},
                    start(){},
                    end(){},
                    warn(){},
                    error(){},
                },
                isButtonDisabled :false,
                test:{
                    show:false,
                    logs:[],
                },
                bgcx: {
                    loading: false,
                    size: {
                        input: "small",
                        table: "small",
                        button: "small"
                    },
                    detailId: "a0120239A3F7CBB1zPci",
                    userId: "0052022C312B2C9XDI7v",
                    xmxx:{},
                    select:{
                        show:false,
                        header:[],
                        type:"",
                        single:false,
                    },
                    bgjg:"________",
                    budgetPriceConfig: {
                        codes: null
                    },
                    listTabs:["bgrg","bgfy","bgwl"],
                    tab:"base",//base,bgrg,bgfy,bgwl
                    base:{
                        length:19,
                        span:8,
                        data:{
                            fqrxm:"",
                            fqrcybh:"",
                            sszz:"",
                            lsh:"系统自动生成",
                            fqsj:"",
                            xmbh:"",
                            xmbm:"",
                            xmmc:"",
                            ywlx:"",
                            htbh:"",
                            xmssgs:"",
                            gljyxmh:"",
                            xmzt:"",
                            dqlcb:"",
                            xmjl:"",
                            xmjlmc:"",
                            dqlcbrq:"",
                            xsjl:"",
                            qybm:"",
                            fj:"",
                            bgyy:"",
                            bgyysm:"",
                        },
                        items:{
                            f17:{
                                field: "bgyy",
                                label: "变更原因选项",
                                type: "select",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择变更原因选项",
                                options:["设计变更","采购问题","自产品缺陷问题","客户无法签订合同",
                                    "项目管理问题","物资借用","自产品停产替换（批量处理）","灵活用工","二次下发"],
                            },
                            f18:{
                                field: "bgyysm",
                                label: "变更原因说明",
                                type: "text",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入变更原因说明",
                                span:8,
                            },
                            f1:{
                                field: "fqrxm",
                                label: "发起人姓名",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            },
                            f2:{
                                field:"fqsj",
                                label:"发起时间",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            },
                            f3:{
                                field:"sszz",
                                label:"所属组织",
                                type: "text",
                                show: false,
                                readonly:true,
                                required: false,
                            },
                            f4:{
                                field:"lsh",
                                label:"流水号",
                                type: "text",
                                show: false,
                                readonly:true,
                                required: false,
                            },
                            f7:{
                                label:"业务类型",
                                field:"ywlx",
                                type: "text",
                                show: false,
                                readonly:true,
                                required: false,
                            },
                            f8:{
                                label:"合同编号",
                                field:"htbh",
                                type: "text",
                                show: false,
                                readonly:true,
                                required: false,
                            },
                            f9:{
                                label:"项目所属公司",
                                field:"xmssgs",
                                type: "text",
                                show: false,
                                readonly:true,
                                required: false,
                            },
                            f10:{
                                label:"关联交易项目号",
                                field:"gljyxmh",
                                type: "text",
                                show: false,
                                readonly:true,
                                required: false,
                            },
                            f11:{
                                label:"项目状态",
                                field:"xmzt",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            },
                            f12:{
                                label:"当前里程碑",
                                field:"dqlcb",
                                type: "text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f5:{
                                field: "xmbm",
                                label: "项目编号",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            },
                            f6:{
                                field: "xmmc",
                                label: "项目名称",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            },
                            f19:{
                                field: "fj",
                                label: "附件(变更单等)",
                                type: "file",
                                show: true,
                                readonly: false,
                                required: false,
                                button:"选择附件",
                                placeholder: "请选择附件",
                                span:8,
                            },
                            f14:{
                                label:"项目经理",
                                field:"xmjlmc",
                                type: "text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f13:{
                                label:"当前里程碑日期",
                                field:"dqlcbrq",
                                type: "text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f15:{
                                label:"销售经理",
                                field:"xsjl",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            },
                            f16:{
                                label:"签约部门",
                                field:"qybm",
                                type: "text",
                                show: false,
                                readonly: true,
                                required: false,
                            }
                        },
                    },
                    bgrg:{
                        label:"变更人工",
                        button:"增加作业",
                        copy:{
                            xmzymc:{
                                fields:["id@zymc","name@xmzymc","sygzlbl@sygzbl","zyzb"]
                            },
                            cpxmc:{
                                fields:["id@cpx","name@cpxmc","cpxyjzcb"]
                            }
                        },
                        index:-1,
                        select:{
                            xmzymc:{
                                single:false,
                                title:"选择项目作业",
                                error:"请至少选择一条项目作业！",
                                header:[
                                    {
                                        label:"作业序号",
                                        field:"zyxh",
                                    },
                                    {
                                        label:"作业名称",
                                        field:"name",
                                    },
                                    {
                                        label:"作业占比(%)",
                                        field:"zyzb",
                                    },
                                    {
                                        label:"已填报工作量比例",
                                        field:"ytbgzbls",
                                    },
                                    {
                                        label:"剩余工作比例",
                                        field:"sygzblwb",
                                    },
                                ],
                            },
                            cpxmc:{
                                single:false,
                                title:"选择产品线",
                                error:"请至少选择一条产品线！",
                                header:[
                                    {
                                        label:"产品线名称",
                                        field:"name",
                                    },
                                    {
                                        label:"产品线预计总成本",
                                        field:"cpxyjzcb",
                                    }
                                ],
                            }
                        },
                        empty:{
                            xmxx:"",
                            xmbh:"",
                            xmmc:"",
                            zymc:"",
                            xmzymc:"",
                            cpx:"",
                            cpxmc:"",
                            sygzbl:"",
                            bggzbl:"",
                            bghsybl:"",
                            cpxyjzcb:0,
                            zyzb:0,
                        },
                        data:[
                            // {
                            //     xmxx:"",
                            //     xmbh:"",
                            //     xmmc:"",
                            //     zymc:"",
                            //     xmzymc:"",
                            //     cpx:"",
                            //     cpxmc:"",
                            //     sygzbl:"",
                            //     bggzbl:"",
                            //     bghsybl:"",
                            //     cpxyjzcb:0,
                            //     zyzb:0,
                            // }
                        ],
                        header:[
                            {
                                label:"作业名称",
                                required:true,
                                readonly:false,
                                field:"xmzymc",
                                type:"search",
                                placeholder:"请选择项目作业",
                            },
                            {
                                label:"产品线",
                                required:true,
                                readonly:false,
                                field:"cpxmc",
                                type:"search",
                                placeholder:"请选择产品线",
                            },
                            {
                                label:"剩余工作比例（%）",
                                required:false,
                                readonly:true,
                                field:"sygzbl",
                                type:"number",
                            },
                            {
                                label:"变更工作比例（%）",
                                required:true,
                                readonly:false,
                                field:"bggzbl",
                                type:"number",
                                max:0,
                                step:0.1,
                                validate(val){
                                    if(val*1==0){
                                        return "变更工作比例不能为0";
                                    }
                                    return "";
                                },
                            },
                            {
                                label:"变更后剩余比例（%）",
                                required:false,
                                readonly:true,
                                field:"bghsybl",
                                type:"number",
                            }
                        ],
                    },
                    bgfy:{
                        label:"变更费用",
                        button:"增加费用",
                        fykfyOptions:{
                            "中标及保函费":"6401050204",
                            "专项会议费":"6401050205",
                            "差旅费":"6401050303",
                            "运保费":"6401030202",
                            "工程人工-设计":"S43PS00001",
                            "研发人工":"S43PS00001",
                            "质量人工":"S43PS00001",
                            "交通费":"6401050303",
                            "项目培训费":"6401050203",
                            "测试检验费":"6401050201",
                            "定制开发费":"6401050206",
                            "工程会议费":"6401050305",
                            "其他费用":"6401050391",
                            "办公费":"6401050301",
                            "邮电费":"6401050302",
                            "加急费":"6401050391",
                            "FAT费":"6401050391"
                        },
                        copy:{
                            fymc:{
                                fields:["id@fygl","name@fymc","je","je@bgqje","je@bghfy"]
                            }
                        },
                        index:-1,
                        select:{
                            fymc:{
                                single:false,
                                title:"选择费用管理",
                                error:"请至少选择一条费用管理！",
                                header:[
                                    {
                                        label:"费用名称",
                                        field:"name",
                                    },
                                    {
                                        label:"金额",
                                        field:"je",
                                    },
                                    {
                                        label:"已发生金额",
                                        field:"yfsje",
                                    },
                                    {
                                        label:"余额",
                                        field:"je",
                                    },
                                    {
                                        label:"变更余额",
                                        field:"bgje",
                                    },
                                    {
                                        label:"变更后金额",
                                        field:"bghje",
                                    }
                                ],
                            },
                            fykfy:{
                                single:false,
                                title:"选择费用库费用",
                                error:"请至少选择一条费用库费用！",
                                header:[
                                    {
                                        label:"费用名称",
                                        field:"name",
                                    },
                                    {
                                        label:"成本要素",
                                        field:"cbys",
                                    }
                                ],
                            }
                        },
                        empty:{
                            xmxx:"",
                            xmbh:"",
                            xmmc:"",
                            fygl:"",
                            fymc:"",
                            je:"",
                            bgqje:"",
                            bged:"",
                            bghfy:"",
                            isFykfy:false,
                        },
                        data:[
                            // {
                            //     xmxx:"",
                            //     xmbh:"",
                            //     xmmc:"",
                            //     fygl:"",
                            //     fymc:"",
                            //     je:"",
                            //     bgqje:"",
                            //     bged:"",
                            //     bghfy:"",
                            // }
                        ],
                        header:[
                            {
                                label:"费用管理",
                                required:true,
                                readonly:false,
                                field:"fymc",
                                type:"search",
                                placeholder:"请选择费用管理",
                            },
                            {
                                label:"金额（元）",
                                required:false,
                                readonly:true,
                                field:"je",
                                type:"number",
                            },
                            {
                                label:"剩余金额（元）",
                                required:false,
                                readonly:true,
                                field:"bgqje",
                                type:"number",
                            },
                            {
                                label:"变更金额（元）",
                                required:true,
                                readonly:false,
                                field:"bged",
                                type:"number",
                                validate(val){
                                    if(val*1==0){
                                        return "变更金额不能为0";
                                    }
                                    return "";
                                },
                            },
                            {
                                label:"变更后金额（元）",
                                required:false,
                                readonly:true,
                                field:"bghfy",
                                type:"number",
                            }
                        ],
                    },
                    bgwl:{
                        label:"变更物料",
                        button:"增加项目物料",
                        copy:{
                            wlmc:{
                                // fields:["id@pzgl","name@wlmc","wlbh@wlbm","sl","dw","sl@bghsl","wlsx"]
                                fields:["id@pzgl","name@wlmc","wlbh@wlbm","sl","dw","sl@bghsl","wlsx","wlzcbnew@wlzcb","htbh","cpx","enmng","fhsl","wlsx","prosblx","sjbm@sjbm","sbdkz@sbdkz","ysj@ysj","rksl@rksl","matkl"]
                            },
                            xmwl:{
                                fields:["name@wlmc","cpdm@wlbm","wlsx","prosblx","pzbjsxhbm@sjbm","matkl","sbdkz"]
                            },
                            wl2pzgl:{
                                fields:["name","cpdm@wlbh","sl","vrkme@dw","beskz@cglx","sfyx","productprice@bzjg","htbh","cpx",
                                    "werks@gcbm","vendor@sccj","groes@gg","normt@ybxh","jhjhsj","webaz@shsj","wlsx","prosblx","pzbjsxhbm@sjbm","sbdkz@sbdkz","matkl"]
                            }
                        },
                        index:-1,
                        select:{
                            wlmc:{
                                single:false,
                                title:"选择物料",
                                error:"请至少选择一条物料！",
                                header:[
                                    {
                                        label:"物料名称",
                                        field:"name",
                                    },
                                    {
                                        label:"物料编码",
                                        field:"wlbh",
                                    },
                                    {
                                        label:"物料属性",
                                        field:"wlsx",
                                    },
                                    {
                                        label:"数量",
                                        field:"sl",
                                    },
                                    {
                                        label:"单位",
                                        field:"dw",
                                    },
                                    {
                                        label:"分包价格",
                                        field:"fbjg",
                                    }
                                    ,
                                    {
                                        label:"非标成本(单价)",
                                        field:"wlzcbnew",
                                    }
                                    ,
                                    {
                                        label:"独立集中",
                                        field:"sbdkz",
                                    }
                                ],
                            },
                            xmwl:{
                                single:false,
                                title:"选择项目物料",
                                error:"请至少选择一条项目物料！",
                                header:[
                                    {
                                        field:"name",
                                        label:"物料名称"
                                    },
                                    {
                                        field:"cpdm",
                                        label:"物料编码"
                                    },
                                    {
                                        field:"prosblx",
                                        label:"物料类型"
                                    },
                                    {
                                        field:"pzbjsxhbm",
                                        label:"技术型号编码",
                                    },
                                    {
                                        field:"jsxhyxj",
                                        label:"技术型号优先级",
                                    },
                                    {
                                        field:"mmsta",
                                        label:"工厂采购状态",
                                    },

                                    // {
                                    //     field:"werks",
                                    //     label:"工厂编码",
                                    // },
                                    {
                                        field:"vendor",
                                        label:"生产厂家",
                                    },
                                    {
                                        field:"groes",
                                        label:"大小/量纲",
                                    },
                                    {
                                        field:"normt",
                                        label:"型号",
                                    },
                                    
                                    {
                                        label:"独立集中",
                                        field:"sbdkz",
                                    }
                                    ,
                                    {
                                        label:"物料组",
                                        field:"matkl",
                                    }
                                ],
                            }
                        },
                        empty:{
                            wlmc:"",
                            pzgl:"",
                            wlbm:"",
                            sjbm:"",
                                prosblx:"",
                            sl:"",
                            bgsl:"",
                            bghsl:"",
                            dw:"",
                            sfbg:"",
                            htbh:"",
                            cpx:"",
                            matkl:"",
                                sbdkz:"",
                            isPzgl:false,
                        },
                        data:[
                            {
                                wlmc:"",
                                pzgl:"",
                                wlbm:"",
                                sjbm:"",
                                prosblx:"",
                                sl:"",
                                bgsl:"",
                                bghsl:"",
                                dw:"",
                                sfbg:"",
                                htbh:"",
                                cpx:"",
                                matkl:"",
                                sbdkz:"",
                                isPzgl:false,
                            }
                        ],
                        header:[
                            {
                                label:"物料名称",
                                type:"search",
                                required:true,
                                readonly:false,
                                field:"wlmc",
                                placeholder:"请选择物料",
                            },
                            {
                                label:"物料编码",
                                required:false,
                                readonly:true,
                                field:"wlbm",
                            },
                            {
                                label:"技术编码",
                                required:false,
                                readonly:true,
                                field:"sjbm",
                            },
                            {
                                label:"物料类型",
                                required:false,
                                readonly:true,
                                field:"prosblx",
                                width:110,
                            },
                            {
                                label:"数量",
                                required:false,
                                readonly:true,
                                field:"sl",
                                type:"number",
                                width:100,
                            },
                            {
                                label:"变更数量",
                                required:true,
                                readonly:false,
                                field:"bgsl",
                                type:"number",
                                // min:0,
                                validate(val){
                                    if(val*1==0){
                                        // return "变更数量不能为0";
                                    }
                                    return "";
                                },
                                width:100,
                            },
                            {
                                label:"变更后数量",
                                required:false,
                                readonly:true,
                                field:"bghsl",
                                type:"number",
                                width:90,
                            },
                            {
                              label:"合同编号",
                              required:true,
                              readonly:false,
                              field:"htbh",
                              type:"select",
                              options:[""],
                              validate(val){
                                    if(val==""){
                                        return "请选择合同编号";
                                    }
                                    return "";
                                },
                              
                            },
                            {
                              label:"产品线",
                              required:true,
                              readonly:false,
                              field:"cpx",
                              type:"select",
                              options:[],
                              width:100,
                              validate(val){
                                    if(val==""){
                                        return "请选择产品线";
                                    }
                                    return "";
                                },
                            },
                            // {
                            //     label:"单位",
                            //     required:false,
                            //     readonly:true,
                            //     field:"dw",
                            // },
                            {
                              label:"非标成本(单价)",
                              required:false,
                              readonly:true,
                              field:"wlzcb",
                              type:"number",
                              width:100,
                            },
                            {
                              label:"预算价(单价)",
                              required:false,
                              readonly:true,
                              field:"ysj",
                              type:"number",
                              width:100,
                            },
                            {
                              label:"分包变更金额",
                              required:false,
                              readonly:true,
                              field:"fbbgje",
                              type:"number",
                              width:100,
                            },
                            {
                              label:"提货数",
                              required:false,
                              readonly:true,
                              field:"enmng",
                              width:80,
                            },
                            {
                              label:"申请发货",
                              required:false,
                              readonly:true,
                              field:"fhsl",
                              width:80,
                            },
                            {
                              label:"非标物料名称",
                              required:false,
                              readonly:false,
                              field:"fbwlmc",
                              width:80,
                            },
                            {
                              label:"独立集中",
                              required:false,
                              readonly:true,
                              field:"sbdkz",
                              width:80,
                            },
                            {
                              label:"入库数量",
                              required:false,
                              readonly:true,
                              field:"rksl",
                              width:80,
                            },
                            {
                              label:"物料组",
                              required:false,
                              readonly:true,
                              field:"matkl",
                              width:80,
                            },
                            
                        ],
                        excel:{
                            show:false,
                            headers:[],
                            data:{
                                list:[],
                                percent:{
                                    value:0,
                                    text:"正在准备导入",
                                },
                            },
                            errors:[],
                        },
                    },
                    fb:{
                        label:"新增分包",
                        span:8,
                        length:9,
                        loading:false,
                        show:false,
                        items:{
                            f1:{
                                label:"分包名称",
                                field:"name",
                                type:"select",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择分包名称",
                                options:['安装施工分包','电气盘柜分包','视频显示分包','操作台分包','特殊仪表分包',
                                    '专用设备分包','应用软件分包','各类控制系统分包','其他分包','安装施工分包',
                                    '维修分包','服务分包','工程设计分包'],
                            },
                            f2:{
                                label:"分包价格（不含税）(元)",
                                field:"fbjg",
                                type:"number",
                                show: true,
                                readonly: false,
                                required: false,
                                placeholder: "请输入分包价格",
                            },
                            f3:{
                                label:"开始执行时间",
                                field:"zxsj",
                                type:"date",
                                show: true,
                                readonly: false,
                                required: false,
                                placeholder: "请选择开始执行时间",
                            },
                            f10:{
                                label:"采购组",
                                field:"cgz",
                                type:"select",
                                options:["采购组1","采购组2","采购组3",],
                                show: true,
                                readonly: false,
                                required: false,
                                placeholder: "请选择采购组",
                            },
                            f4:{
                                label:"是否立即采购",
                                field:"sfljcg",
                                type:"select",
                                required:false,
                                options:[
                                   
                                    {
                                        value:"否",
                                        label:"否"
                                    },
                                ],
                                show: false,
                                readonly: false,
                                placeholder: "请选择是否立即采购",
                            },
                            f5:{
                                label:"成本要素",
                                field:"cbys",
                                type:"select",
                                required:false,
                                options:["成本要素1","成本要素2","成本要素3",],
                                show: false,
                                readonly: false,
                                placeholder: "请选择成本要素",
                            },
                            f6:{
                                label:"币种",
                                field:"currency",
                                type:"select",
                                options:[],
                                show: true,
                                readonly: false,
                                required: false,
                                placeholder: "请输入币种",
                            },
                            f7:{
                                label:"税率",
                                field:"slv",
                                type:"select",
                                options:["6%","9%","13%"],
                                show: true,
                                readonly: false,
                                required: false,
                                placeholder: "请选择税率",
                            },
                            f8:{
                                label:"分包说明（附件）",
                                field:"fbsm",
                                type:"fileDialog",
                                required:false,
                                show: true,
                                readonly: false,
                                placeholder: "请选择分包说明（附件）",
                                button:"选择附件",
                                limit:999
                            },
                            f9:{
                                label:"备注",
                                field:"bz",
                                type:"text",
                                required:false,
                                show: true,
                                
                            },
                        },
                        empty:{
                            name:"",
                            fbjg:"",
                            zxsj:"",
                            cgz:"",
                            currency:"CNY",
                            wlz:"",
                            cbys:"",
                            fbsm:"",
                            xmxx:"",
                            createbyid:"",
                            ownerid:"",
                            lastmodifybyid:"",
                            sl:"0",
                            bgsl:"1",
                            bghsl:"1",
                            slv:"",
                            spzt:"未审批",
                            sfljcg:"",
                            bz:""
                        },
                        data:{
                            name:"",
                            fbjg:"",
                            zxsj:"",
                            cgz:"",
                            currency:"CNY",
                            wlz:"",
                            cbys:"",
                            fbsm:"",
                            xmxx:"",
                            createbyid:"",
                            ownerid:"",
                            lastmodifybyid:"",
                            sl:"0",
                            bgsl:"1",
                            bghsl:"1",
                            slv:"",
                            spzt:"未审批",
                            sfljcg:"",
                            bz:""
                        },
                        list:[],
                    },
                    xmcpxzcpzk:{
                        data:{}
                    }
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "addbgcx-component",
                    // 按钮
                    compName: "新建变更查询",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "替换标准的新建变更查询",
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
                    fontSize: 14,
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
                fco.open().log().vue("addBgcx").step("报价").step("变更管理").step("发起变更").step("提交审批").id(detailId).create();
                if (detailId != "") {
                    this.bgcx.detailId = detailId;
                }
                let userId = fus.getUserId();
                if (userId != "") {
                    this.bgcx.userId = userId;
                }
                this.testLog();
                this.loadBaseData();
            },
            mountedInit() {
                console.warn("页面加载完成：",fus.dateFormat('yyyy年MM月dd日 HH时mm分ss秒', new Date()));
                console.warn("当前组件：addBgcx.vue");
                //fus.hideClose("新建变更查询");
            },
            loadBaseData(){
                let open=fco.open();
                let xmid=this.bgcx.detailId;
                //另外：提交变更审批的时候，把项目的一二三级费用审核人，更新至变更查询的一二三级费用审核人，这个审批工作流会用到
                let xmxx2bgcx={xmjlfyshr:"yjfyshr",gcbjl:"ejfyshr",xmfyzsr:"sjfyshr",};
                let xmxxSql=`select xmxx.id as xmbh,xmxx.name as xmbm,xmxx.post1 as xmmc,xmxx.ZSD023_T as ywlx,contract.hetongbh as htbh,
                    xmxx.BUTXT as xmssgs,xmxx.gljyzxmh as gljyxmh,xmxx.INACT_J as xmzt,xmxx.dqlcb,xmxx.xmjl,
                    ccuser.name as xmjlmc,xmxx.lcbfprq as dqlcbrq,xmxx.xsjl,xmxx.ZPS005 as qybm,xmxx.werks,xmxx.vbukr,
                    xmxx.xmjlfyshr,xmxx.gcbjl,xmxx.xmfyzsr,xmxx.ymxzbs
                    from xmxx
                    left join contract on contract.id=xmxx.hetong
                    left join ccuser on ccuser.id=xmxx.xmjl
                    where xmxx.id='${xmid}' and xmxx.is_deleted=0`;
                open.select().from("xmxx").sql(xmxxSql);
                let xmxx=fco.getOne()||{xmbh:xmid};
                this.console.log("loadBaseData.xmxx",xmxx);
                this.bgcx.xmxx=xmxx;
                //基本信息
                let base=this.bgcx.base.data;

                base.fqsj=fus.dateFormat("yyyy-MM-dd HH:mm:ss",new Date());
                for(let field in xmxx){
                    if(field=="CCObjectAPI"){
                        continue;
                    }
                    base[field]=xmxx[field];
                }
                for(let field in xmxx2bgcx){
                    let x2b=xmxx2bgcx[field];
                    base[x2b]=xmxx[field];
                }
                let userId=this.bgcx.userId;
                let user=open.select().from("ccuser").id(userId);
                base.fqrxm=user.name;
                base.sszz=user.bmmc;
                this.baseDataFormat();
                base.xmssgs=xmxx.vbukr;
                base.xmdgsdm=xmxx.vbukr;
                this.console.log("loadBaseData.base.data",this.bgcx.base.data);
                //变更人工
                let bgrg=this.bgcx.bgrg;
                bgrg.xmxx=xmxx.xmbh;
                bgrg.xmmc=xmxx.xmmc;
                //变更费用
                let bgfy=this.bgcx.bgfy;
                bgfy.xmxx=xmxx.xmbh;
                bgfy.xmmc=xmxx.xmmc;
                //变更物料
                let bgwl=this.bgcx.bgwl;
                bgwl.xmxx=xmxx.xmbh;
                bgwl.xmmc=xmxx.xmmc;
                this.loadOptions();

                let xmcpxList =open.select().from("xmcpx").sql(`select name,if(zcpzk=0,60, zcpzk ) zcpzk ,htbh from xmcpx where xm = '${xmid}'`);
                if(xmcpxList.length>0){
                        for(let item of xmcpxList){
                            let  htbhcpx = item.htbh+"-"+item.name;
                            
                            // this.bgcx.xmcpxzcpzk.data.set(htbhcpx,item.zcpzk);
                            this.$set(this.bgcx.xmcpxzcpzk.data, htbhcpx, item.zcpzk);
                        }
                        
                }
                this.console.log("this.bgcx.xmcpxzcpzk.data",this.bgcx.xmcpxzcpzk.data);
                
                //导入物料模板表头
                let listHeaders=this.bgcx.bgwl.header;
                let headers=[
                    {
                        field:"pzgl",
                        label:"配置管理ID",
                    },
                ];
                for(let head of listHeaders){
                    // if(head.label=="变更后数量"){
                    if(head.label!="配置管理ID" && head.label!="物料编码" && head.label!="物料名称" &&head.label!="数量" &&head.label!="变更数量"){
                        continue;
                    }
                    headers.push(head);
                }
                let mc=headers[1];
                let bm=headers[2];
                headers[1]=bm;
                headers[2]=mc;
                this.bgcx.bgwl.excel.headers=headers;
                this.loadBudgetPriceConfig();
            },
            loadBudgetPriceConfig() {
                // 直接访问数据库，查询数据库中的数据
                let list=fco.open().select().from("ysjwlh").sql("SELECT wlbm FROM ysjwlh");
                let codes = list.map(item => item.wlbm).filter(code => code && code.trim() !== "");
                this.bgcx.budgetPriceConfig.codes = new Set(codes);
                console.log("预算价物料编码加载成功，数量:", this.bgcx.budgetPriceConfig.codes.size);
                // 两种方法，上面适合数据量小，下面是完整的前后端的逻辑，适合数据量较大或者需要复杂逻辑处理的情况
                // let result = fco.callJava()
                //     .class("BudgetPriceMaterialController")
                //     .method("getBudgetPriceMaterials")
                //     .params()
                //     .send();
                // if (result && result.data?.success) {
                //     this.bgcx.budgetPriceConfig.codes = new Set(result.data.codes || []);
                //     // this.bgcx.budgetPriceConfig.groups = new Set(result.groups || []);
                //     console.log("预算价配置加载成功，物料编码数:", this.bgcx.budgetPriceConfig.codes.size);
                // } else {
                //     console.warn("预算价配置加载失败", result);
                //     this.bgcx.budgetPriceConfig.codes = new Set();
                //     // this.bgcx.budgetPriceConfig.groups = new Set();
                // }
            },

            loadOptions(){
                let load=(name,header)=>{
                    let type=name+"_"+header.field;
                    let dtype={fb_name:"分包名称",fb_cgz:"采购组",fb_wlz:"物料组",fb_cbys:"成本要素",fb_slv:"税率",fb_currency:"币种"};
                    let list=fco.open().select().from("dataOption").where(`dtype='${dtype[type]}' order by dorder`).list();
                    this.console.log("loadOptions",type,dtype[type],list);
                    if(list.length>0){
                        header.options=[];
                        for(let item of list){
                            header.options.push({label:item.dlabel,value:item.dvalue});
                        }
                        if(type=="fb_slv"||type=="fb_currency"){
                            this.bgcx.fb.data[header.field]=header.options[0].value;
                            this.bgcx.fb.empty[header.field]=header.options[0].value;
                        }
                    }
                };
                let fbHeader=this.bgcx.fb.items;
                for(let f in fbHeader){
                    let item=fbHeader[f];
                    if(item.type=="select"){
                        load('fb',item);
                    }
                }
                for(let h in this.bgcx.bgwl.header){
                  if(this.bgcx.bgwl.header[h].field == "htbh"){
                    let xmid=this.bgcx.detailId;
                    let htbhList = fco.open().select().from("bcht").sql(`select ifnull(htbh,'') as htbh from bcht where xmbh = '${xmid}' and is_deleted = 0`);
                    for(let i in htbhList){
                      this.bgcx.bgwl.header[h].options.push(htbhList[i].htbh);
                    }
                  }
                }
            },
            baseDataFormat(){
               let item=this.bgcx.base.data;
               item.dqlcbrq=fus.dateFormat("yyyy-MM-dd",item.dqlcbrq);
            },
            getUploadParams(){
                return fco.getOpenParams();
            },
            isInput(header,item){
                let type=header.type;
                if(type){
                    return type=="text"||type=="number"||item.isPzgl;
                }
                return true;
            },
            inputType(header,item){
                if(item.isPzgl&&header.field=="wlmc"){
                    return "text";
                }
                return header.type;
            },
            isSelect(header){
                let type=header.type;
                if(type){
                    return type=="select";
                }
                return false;
            },
            isSearch(header,item){
                /*if(header.field=="wlmc"){
                    this.console.log("isSearch",`type:${header.type},isPzgl:${item.isPzgl}`);
                }*/
                let type=header.type;
                if(type){
                    return type=="search"&&!item.isPzgl;
                }
                return false;
            },
            isDisabled(header,item){
                if(header.field=="wlmc"){
                    this.console.log("isDisabled",`readonly:${header.readonly},isPzgl:${item.isPzgl}`);
                }
                
                if(header.field=="wlmc"&&item.isPzgl){
                    return true;
                }
                if(header.field=="bgsl"&&item.wlsx=="分包" && item.sl=="0"){
                    return true;
                }
                if(header.field=="wlzcb" && item.isPzgl && (item.wlbm == "9000000005" || item.wlbm == "9000000006")){
                    // this.console.log("isDisabled",`readonly:${header.readonly},isPzgl:${item.isPzgl}`);
                    return false;
                }
                if(header.field=="ysj" && item.isPzgl  && item.sftxysj == "1"){
                    // this.console.log("isDisabled",`readonly:${header.readonly},isPzgl:${item.isPzgl}`);
                    return false;
                }else if(header.field=="ysj" && item.isPzgl  && this.istxysj(item.wlbm,item.matkl)){
                    return false;
                }
                if(header.field=="fbbgje"  &&item.wlsx=="分包"  && item.sl!="0" && item.bgsl=="0" ){
                    return false;
                }

                if(header.readonly!=undefined){
                    return header.readonly;
                }
                return false;
            },
            listFile(){
                return fco.open().select("id,name,type,createdate").from("File")
                    .where(`ownerid='${this.bgcx.userId}' order by createdate desc`).list();
            },
            downloadFile(fileId){
                fco.downloadFile(fileId);
            },
            querySearch(keyword,load,name,header,currentRow){
                let xmid=this.bgcx.detailId;
                let arr=[];
                let otherWhere="";
                let type=name+"_"+header.field;
                keyword=keyword||"";
                this.console.log("querySearch1",type,keyword);
                let open=fco.open();
                switch (type) {
                    case "bgwl_wlmc":{
                        let werks=this.bgcx.xmxx.werks;
                        if(keyword){
                            otherWhere+=` and (p.name like '%${keyword}%' or p.wlbh like '%${keyword}%')`;
                        }
                        
                        let bgwldata = this.bgcx.bgwl.data;
                        
                        let pzglIdStr="";
                        for(let bgwlObj of bgwldata)
                        {
                            let pzglId = bgwlObj.pzgl;
                            if(pzglId != undefined && pzglId !='' && pzglId != null)
                            {
                                pzglIdStr = pzglIdStr + ",'"+ pzglId + "'";
                                

                            }

                        }
                        console.log("pzglIdStr="+pzglIdStr+"bgwldata="+bgwldata);

                        if(pzglIdStr != undefined && pzglIdStr !='' && pzglIdStr != null)
                        {
                            otherWhere = otherWhere + " and p.id not in (" + pzglIdStr.substring(1) + ")";

                        }

                        // let condition=`p.xmxx='${xmid}' and (p.spzt<>'审批中' or spzt is null)   and p.sl <> 0 and p.is_deleted=0 and  (wlsx='项目物料' or wlsx='分包') and (p.wlbh not like '9000000006%' or p.wlbh is null) and (p.wlzt!='已发货' or p.wlzt is null)  `;
                        let condition=`p.xmxx='${xmid}' and (p.spzt<>'审批中' or spzt is null)   and p.sl <> 0 and p.is_deleted=0 and  (wlsx='项目物料' or (wlsx='分包' and ((EBELN is null or EBELN ='') OR CAST(rksl AS DECIMAL(3,2))<1) and p.name not like '关联交易%'))  and (p.wlzt!='已发货' or p.wlzt is null)  `;
                        if(this.bgcx.xmxx.ymxzbs!='自动生成'){
                            condition=`p.xmxx='${xmid}' and (p.spzt<>'审批中' or spzt is null)   and p.sl <> 0 and p.is_deleted=0 and  (wlsx='项目物料')  and (p.wlzt!='已发货' or p.wlzt is null)  `;
                        }
                        
                        this.console.log("querySearch",type,keyword);
                        arr=open.select().from("pzgl").sql(`select p.*,w.SBDKZ sbdkz,case w.STPRS_1 when 0 then pro.sscb else   ifnull(w.STPRS_1, pro.sscb) end as  gccb,i.listprice as biaozhunjiage, case gcsyfl when '1' then '外购品' else  ifnull(pro.wgplx,pro.sblx) end as  prosblx,case p.wlbh when '9000000006' then wlsycb else wlzcb end as wlzcbnew from pzgl p left join product pro on p.wlbh = pro.cpdm and pro.is_deleted = '0' and pro.cpdm not like '900000000%' left join  wlgc  w on w.wlmc= pro.id and w.is_deleted ="0" and w.werks='${werks}' left join pricebookitem i on i.productid = pro.id where ${condition} ${otherWhere} limit 20`);
                        for(let obj of arr){
                            obj.value=obj.name;
                            let wlbh=obj.wlbh?obj.wlbh+'-':'';
                            obj.option={text:`${wlbh}${obj.name}`};
                            


                        }
                        break;
                    }
                    case "bgfy_fymc":{
                        if(currentRow && currentRow.isFykfy === true){
                            let fykfyOptions = this.bgcx.bgfy.fykfyOptions;
                            let fykfyList = Object.keys(fykfyOptions);
                            if(keyword){
                                fykfyList = fykfyList.filter(name => name.indexOf(keyword) > -1);
                            }
                            arr = fykfyList.slice(0, 20).map(name => {
                                return {
                                    value: name,
                                    option: {text: name},
                                    name: name,
                                    cbys: fykfyOptions[name]
                                };
                            });
                        }else{
                        if(keyword){
                            otherWhere+=` and name like '%${keyword}%'`;
                        }
                            let arr=open.select().from("fyjh").sql(`select * from fyjh where is_deleted=0 and xmxx='${xmid}' and cbys in ('6401050206','6401050203','6401050204','6401050205','6401050303','6401030202','6401050201','6401050103','6401050305','6401050391','6401050301','6401050302')  ${otherWhere}`);
                            // let nameMap = new Map();
                            // for(let obj of allArr){
                            //     if(!nameMap.has(obj.name+obj.id)){
                            //         nameMap.set(obj.name+obj.id, obj);
                            //     }
                            // }
                            // arr = Array.from(nameMap.values()).slice(0, 20);
                            console.log("fyjhs="+arr);
                        for(let obj of arr){
                            obj.value=obj.name;
                            obj.option={text:obj.name};
                            }
                        }
                        break;
                    }
                    case "bgrg_xmzymc":{
                        if(keyword){
                            otherWhere+=` and name like '%${keyword}%'`;
                        }
                        arr=open.select().from("xmzy").sql(`select * from xmzy where is_deleted=0 and xm='${xmid}' ${otherWhere} order by zyxh limit 20`);
                        for(let obj of arr){
                            obj.value=obj.name;
                            obj.option={text:obj.name};
                        }
                        break;
                    }
                    case "bgrg_cpxmc":{
                        if(keyword){
                            otherWhere+=` and name like '%${keyword}%'`;
                        }
                        arr=open.select().from("xmcpx").sql(`select * from xmcpx where is_deleted=0 and xm='${xmid}' ${otherWhere} limit 20`);
                        for(let obj of arr){                            
                            obj.value=obj.name;
                            obj.option={text:obj.name};

                            let cpxje = open.select().from("xmcpx").sql(`select sum(je) je from fyjh where is_deleted=0 and cbys ='S43PS00001' and xmxx='${xmid}' and cpx ='${obj.name}' and htbh ='${obj.htbh}'  `);
                            if(cpxje){
                                obj.cpxyjzcb = cpxje[0].je;
                            }

                        }
                        break;
                    }
                }
                load(arr);
            },
            searchSelect(item,i,name,header){
                this.console.start("searchSelect");
                let user=this.getBaseObject();
                let wl2pzgl=this.bgcx.bgwl.copy.wl2pzgl;
                let type=name+"_"+header.field;
                this.console.log("searchSelect",item,type);
                let copy=this.bgcx[name].copy[header.field];
                let isFykfy = this.bgcx[name].data[i].isFykfy;
                this.copyFinished(copy,type);
                fus.copyObject(item,this.bgcx[name].data[i],copy);
                if(type=="bgfy_fymc" && isFykfy === true){
                    this.bgcx[name].data[i].isFykfy = true;
                    if(this.bgcx[name].data[i].je === undefined || this.bgcx[name].data[i].je === null || this.bgcx[name].data[i].je === ""){
                        this.bgcx[name].data[i].je = 0;
                    }
                    if(this.bgcx[name].data[i].bgqje === undefined || this.bgcx[name].data[i].bgqje === null || this.bgcx[name].data[i].bgqje === ""){
                        this.bgcx[name].data[i].bgqje = 0;
                    }
                }
                if(type=="bgwl_xmwl"){
                    this.bgcx[name].data[i].bgjg={type:"新增物料",bzjg:item.gccb,cglx:item.sblx,sj:item.biaozhunjiage,gcsyflbs:item.gcsyflbs,sbdkz:item.sbdkz,matkl:item.matkl};
                }else if(type=="bgwl_wlmc"){
                    this.bgcx[name].data[i].bgjg={type:"配置管理",bzjg:item.gccb,cglx:item.prosblx,sj:item.biaozhunjiage,wlzcb:item.wlzcbnew,enmng:item.enmng,fhsl:item.fhsl,matkl:item.matkl,sbdkz:item.sbdkz,ysj:item.ysj,rksl:item.rksl,zcpzk:this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx]};
                    let pzgl={...user,wlsx:"项目物料"};
                    let wlsx = item.wlsx||"";
                    if(wlsx=='分包'){
                        
                        this.bgcx[name].data[i].bgjg={type:"分包",je:item.fbjg,cglx:item.prosblx,sj:item.biaozhunjiage,wlzcb:item.wlzcb,enmng:item.enmng,fhsl:item.fhsl,zcpzk:this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx]};
                    }
                    
                    fus.copyObject(item,pzgl,wl2pzgl);
                    if(wlsx=='项目物料' && item.wlbh == '9000000006' && (item.name == undefined || item.name==""|| item.name==null) )
                    {
                        pzgl.wlmc ="仪表非标物料";

                    }
                    
                    this.bgcx[name].data[i].pzglData=pzgl;
                }else if(type=='bgrg_xmzymc'){
                    let xmid=this.bgcx.detailId;
                    let cpxs=fco.open().select().from("xmcpx").sql(`select * from xmcpx where xm='${xmid}' and is_deleted=0`);
                    if(cpxs.length==1){
                        let cpxCopy=this.bgcx.bgrg.copy.cpxmc;
                        this.copyFinished(cpxCopy,"bgrg_cpxmc");
                        fus.copyObject(cpxs[0],this.bgcx[name].data[i],cpxCopy);
                    }
                }
                this.calcBgjg();
                this.console.end("searchSelect");
            },
            showSearch(i,name,header){
                let type=name+"_"+header.field;
                this.console.log("showSearch",i,type);
                this.bgcx[name].index=i;
                this.bgcx.select.header=this.bgcx[name].select[header.field].header;
                this.bgcx.select.type=type;
                this.bgcx.select.single=this.bgcx[name].select[header.field].single;
                this.bgcx.select.show=true;
                this.bgcx.select.title=this.bgcx[name].select[header.field].title;
            },
            loadSelect(option){
                console.log("加载选择备选");
                let type=this.bgcx.select.type;
                this.console.log("loadSelect.type",type);
                let xmid=this.bgcx.detailId;
                let werks=this.bgcx.xmxx.werks;
                let result={list:[],total:0};
                let where="";
                let keyword=option.keyword;
                let current=option.current||1;
                let size=200;
                let open=fco.open();
                switch (type) {
                    case "bgwl_wlmc":{
                        if(keyword){
                            where=` and (p.name like '%${keyword}%' or p.wlbh like '%${keyword}%' or p.wlsx like '%${keyword}%')`;
                        }

                        let bgwldata = this.bgcx.bgwl.data;
                        
                        let pzglIdStr="";
                        for(let bgwlObj of bgwldata)
                        {
                            let pzglId = bgwlObj.pzgl;
                            if(pzglId != undefined && pzglId !='' && pzglId != null)
                            {
                                pzglIdStr = pzglIdStr + ",'"+ pzglId + "'";
                                

                            }

                        }
                        console.log("pzglIdStr="+pzglIdStr+"bgwldata="+bgwldata);

                        if(pzglIdStr != undefined && pzglIdStr !='' && pzglIdStr != null)
                        {
                            where = where + " and p.id not in (" + pzglIdStr.substring(1) + ")";

                        }

                        let condition=`xmxx='${xmid}' and (spzt<>'审批中' or spzt is null)    and p.sl <> 0 and (wlsx='项目物料' or (wlsx='分包' and ((EBELN is null or EBELN ='') OR CAST(rksl AS DECIMAL(2,2))<1) and p.name not like '关联交易%')) and p.is_deleted=0  and  (p.wlzt!='已发货' or p.wlzt is null) `;

                        if(this.bgcx.xmxx.ymxzbs!='自动生成'){
                            condition=`xmxx='${xmid}' and (spzt<>'审批中' or spzt is null)    and p.sl <> 0 and (wlsx='项目物料' ) and p.is_deleted=0  and  (p.wlzt!='已发货' or p.wlzt is null) `;
                        }

                        result.list=open.select().from("pzgl").sql(`select p.*,w.SBDKZ sbdkz,case w.STPRS_1 when 0 then pro.sscb else   ifnull(w.STPRS_1, pro.sscb) end as  gccb,i.listprice as biaozhunjiage,case gcsyfl when '1' then '外购品' else  ifnull(pro.wgplx,pro.sblx) end  as prosblx,case p.wlbh when '9000000006' then wlsycb else wlzcb end as wlzcbnew from pzgl p left join product pro on p.wlbh = pro.cpdm and pro.is_deleted = '0' and pro.cpdm !='9000000005' and pro.cpdm !='9000000006' and pro.sllx !=''  and pro.sllx is not null  left join  wlgc  w on w.wlmc= pro.id and w.is_deleted ='0' and w.werks=${werks} left join pricebookitem i on i.productid = pro.id where ${condition} ${where} limit ${(current-1)*size},${current*size}`);
                        result.total=open.select().from("pzgl p").where(`${condition} ${where}`).count();
                        break;
                    }
                    case "bgfy_fykfy":{
                        let fykfyOptions = this.bgcx.bgfy.fykfyOptions;
                        let fykfyList = Object.keys(fykfyOptions);
                        if(keyword){
                            fykfyList = fykfyList.filter(name => name.indexOf(keyword) > -1);
                        }
                        result.total = fykfyList.length;
                        let start = (current-1)*size;
                        let end = current*size;
                        result.list = fykfyList.slice(start, end).map(name => {
                            return {
                                name: name,
                                cbys: fykfyOptions[name]
                            };
                        });
                        break;
                    }
                    case "bgfy_fymc":{
                        let currentRow = this.bgcx.bgfy.data[this.bgcx.bgfy.index];
                        if(currentRow && currentRow.isFykfy === true){
                            let fykfyOptions = this.bgcx.bgfy.fykfyOptions;
                            let fykfyList = Object.keys(fykfyOptions);
                            if(keyword){
                                fykfyList = fykfyList.filter(name => name.indexOf(keyword) > -1);
                            }
                            result.total = fykfyList.length;
                            let start = (current-1)*size;
                            let end = current*size;
                            result.list = fykfyList.slice(start, end).map(name => {
                                return {
                                    name: name,
                                    cbys: fykfyOptions[name],
                                    je: 0,
                                    bgqje: 0
                                };
                            });
                        }else{
                        if(keyword){
                            where=` and name like '%${keyword}%'`;
                        }
                            let sqlStr = `select * from fyjh where xmxx='${xmid}' and is_deleted=0 and cbys in ('6401050206','6401050203','6401050204','6401050205','6401050303','6401030202','6401050201','6401050103','6401050305','6401050391','6401050301','6401050302') ${where}`;
                            console.log("查询SQL=", sqlStr);
                            console.log("项目ID=", xmid);
                            let allList=open.select().from("fyjh").sql(sqlStr);
                            console.log("查询结果数量=", allList.length);
                            for(let i=0; i<allList.length; i++){
                                console.log(`第${i+1}条: id=${allList[i].id}, name=${allList[i].name}, cbys=${allList[i].cbys}, xmxx=${allList[i].xmxx}, is_deleted=${allList[i].is_deleted}`);
                            }
                            // let nameMap = new Map();
                            // // for(let obj of allList){
                            // //     if(!nameMap.has(obj.name)){
                            // //         nameMap.set(obj.name, obj);
                            // //     }
                            // // }
                            // let uniqueList = Array.from(nameMap.values());
                            result.total = allList.length;
                            let start = (current-1)*size;
                            let end = current*size;
                            result.list = allList.slice(start, end);
                            console.log("去重后数量=", allList.length);
                            console.log("费用数据列=",result.list);
                        }
                        break;
                    }
                    case "bgrg_xmzymc":{
                        if(keyword){
                            where=` and name like '%${keyword}%'`;
                        }
                        result.list=open.select().from("xmzy")
                        .sql(`select * from xmzy where xm='${xmid}' and is_deleted=0 ${where} order by zyxh limit ${(current-1)*size},${current*size}`);
                        result.total=open.select().from("xmzy").where(`xmxx='${xmid}' and is_deleted=0 ${where}`).count();
                        break;
                    }
                    case "bgrg_cpxmc":{
                        if(keyword){
                            where=` and name like '%${keyword}%'`;
                        }
                        result.list=open.select().from("xmcpx").sql(`select * from xmcpx where xm='${xmid}' and is_deleted=0 ${where} limit ${(current-1)*size},${current*size}`);
                        result.total=open.select().from("xmcpx").where(`xmxx='${xmid}' and is_deleted=0 ${where}`).count();
                        break;
                    }
                    case "bgwl_xmwl":{
                        if(keyword){
                            where=` and (p.name like '%${keyword}%' or p.cpdm like '%${keyword}%' or p.normt like '%${keyword}%' or pzb.jsxhbm like '%${keyword}%')`;
                        }
                        result.list=open.select().from("product").sql(`select p.*,w.SBDKZ sbdkz,w.STPRS_1 gccb,case  w.mmsta  when '01' then '禁止采购' when '02' then '禁止生产' when '03' then '允许采购' else '' end as mmsta,item.listprice as biaozhunjiage,case gcsyfl when '1' then '外购品' else  ifnull(p.wgplx,p.sblx) end as  prosblx from (select p.matkl,p.id,p.name,pzb.jsxhyxj,p.sblx,p.wgplx,p.cpdm,p.syxhbm,p.gcsyfl,pzb.jsxhbm as pzbjsxhbm,p.normt,p.groes,p.vendor   from product p left join  syxhpzbb  pzb on pzb.name = p.cpdm and pzb.is_deleted ='0'  where   p.is_deleted=0    ${where}  ) p left join wlgc w on ifnull(p.pzbjsxhbm,p.cpdm)= w.name and w.is_deleted ='0' left join pricebookitem item on item.productid = p.id where `+
                        `(p.id = '0092024F616BB7Fq4Zvi' or p.cpdm !='9000000006'  ) and ( (p.sblx ='自产品' and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='')  and w.werks=${werks} ) or (p.sblx ='外购品' and (p.wgplx ='外购品' or p.wgplx ='ODM/OEM') and w.STPRS_1!=0 and w.werks=${werks} ) or (p.sblx ='外购品' and p.wgplx !='外购品'  and p.wgplx !='ODM/OEM' and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='') and w.werks=${werks}  ) or (p.gcsyfl = '1' and w.STPRS_1!=0 and w.werks=${werks} ) or (P.cpdm like 'D%') ) limit ${(current-1)*size},${current*size}`);

                        break;
                    }
                }
                return result;
            },
            setSelect(items,obj){
                this.console.start("setSelect");
                let type=this.bgcx.select.type;
                let types=type.split("_");
                let name=types[0];
                let field=types[1];
                let num=items.length;
                let single=this.bgcx.select.single;
                let user=this.getBaseObject();
                let xmid=this.bgcx.detailId;
                if(num==0){
                    this.warnMsg(this.bgcx[name].select[field].error);
                    obj.close=false;
                }else{
                    if(type=="bgfy_fykfy"){
                        let empty=this.bgcx.bgfy.empty;
                        for(let item of items){
                            let newData={...empty};
                            newData.isFykfy=true;
                            newData.fymc=item.name;
                            newData.je=0;
                            newData.bgqje=0;
                            newData.bged=0;
                            newData.bghfy=0;
                            this.bgcx.bgfy.data.push(newData);
                        }
                        obj.close=true;
                        this.calcBgjg();
                        this.console.end("setSelect");
                        return;
                    }
                    let i=this.bgcx[name].index;
                    let total=this.bgcx[name].data.length;
                    let copy=this.bgcx[name].copy[field];
                    let wl2pzgl=this.bgcx.bgwl.copy.wl2pzgl;
                    this.copyFinished(copy,type);
                    this.console.log("setSelect",type,single,i,total);
                    let cpxs=[];
                    if(type=='bgrg_xmzymc'){
                       cpxs=fco.open().select().from("xmcpx").sql(`select * from xmcpx where xm='${xmid}' and is_deleted=0`);
                    }
                    let cpxCopy=this.bgcx.bgrg.copy.cpxmc;
                    this.copyFinished(cpxCopy,"bgrg_cpxmc");
                    if(single){
                        fus.copyObject(items[0],this.bgcx[name].data[i],copy);
                    }else{
                        let j=0;
                        for(;i<total;i++){
                            let item=items[j];
                            if(item){
                                fus.copyObject(item,this.bgcx[name].data[i],copy);
                                if(type=="bgwl_xmwl"){
                                    let pzgl={...user,wlsx:"项目物料"};
                                    fus.copyObject(item,pzgl,wl2pzgl);
                                    this.bgcx[name].data[i].pzglData=pzgl;
                                    this.bgcx[name].data[i].matkl = pzgl.matkl;
                                    // this.bgcx[name].data[i].pzglData
                                    // this.bgcx[name].data[i].pzglData
                                    this.bgcx[name].data[i].bgjg={type:"新增物料",bzjg:item.gccb,cglx:item.prosblx,sj:item.biaozhunjiage,gcsyflbs:item.gcsyflbs,sbdkz:item.sbdkz,matkl:item.matkl};
                                }else if(type=="bgwl_wlmc"){
                                    this.bgcx[name].data[i].bgjg={type:"配置管理",bzjg:item.gccb,cglx:item.prosblx,sj:item.biaozhunjiage,wlzcb:item.wlzcbnew,ysj:item.ysj,rksl:item.rksl,zcpzk:this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx]};
                                    let wlsx=item.wlsx||"";
                                    if(wlsx=='分包'){
                        
                                        this.bgcx[name].data[i].bgjg={type:"分包",je:item.fbjg,cglx:item.prosblx,sj:item.biaozhunjiage,wlzcb:item.wlzcb,enmng:item.enmng,fhsl:item.fhsl,zcpzk:this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx]};
                                    }
                                    if(wlsx=='项目物料' && item.wlbh == '9000000006' && (item.name == undefined || item.name==""|| item.name==null) )
                                    {
                                        this.bgcx[name].data[i].wlmc ="仪表非标物料";

                                    }
                                }else if(type=='bgrg_xmzymc'){
                                    if(cpxs.length==1){
                                        fus.copyObject(cpxs[0],this.bgcx[name].data[i],cpxCopy);
                                    }
                                }
                                j++;
                            }else{
                                break;
                            }
                        }
                        let more=items.slice(j);
                        if(more.length>0){
                            this.addBgmx(name,num-1,(data,index)=>{
                                let src=more[index];
                                fus.copyObject(src,data,copy);
                                data.isPzgl=type=="bgwl_xmwl";
                                if(data.isPzgl){
                                    let pzgl={...user,wlsx:"项目物料"};
                                    fus.copyObject(src,pzgl,wl2pzgl);
                                    data.pzglData=pzgl;
                                    data.bgjg={type:"新增物料",bzjg:src.gccb,cglx:src.prosblx,sj:src.biaozhunjiage,gcsyflbs:src.gcsyflbs};
                                }else if(type=="bgwl_wlmc"){
                                    data.bgjg={type:"配置管理",bzjg:src.gccb,cglx:src.prosblx,sj:src.biaozhunjiage,wlzcb:src.wlzcbnew,ysj:src.ysj,rksl:src.rksl};
                                    let wlsx=src.wlsx||"";
                                    if(wlsx=='分包'){
                        
                                        this.bgcx[name].data[i].bgjg={type:"分包",je:src.fbjg};
                                    }
                                    if(wlsx=='项目物料' && src.wlbh == '9000000006' && (src.name == undefined || src.name==""|| src.name==null) )
                                    {
                                        this.bgcx[name].data[i].wlmc ="仪表非标物料";

                                    } 

                                }else if(type=='bgrg_xmzymc'){
                                    if(cpxs.length==1){
                                        fus.copyObject(cpxs[0],data,cpxCopy);
                                    }
                                }
                            });
                        }
                    }
                    obj.close=true;
                }
                this.calcBgjg();
                this.console.end("setSelect");
            },
            closeSelect(val){
                this.bgcx.select.show=val;
                let type=this.bgcx.select.type;
                if(type=="bgwl_xmwl"){
                    //项目物料取消选择删除空行
                    let i=this.bgcx.bgwl.data.length;
                    let last=this.bgcx.bgwl.data[i-1];
                    if(last.wlmc==""){
                        this.bgcx.bgwl.data.pop();
                    }
                }
            },
            dataInput(item,name,header){
                let type=name+"_"+header.field;
                this.console.log("dataInput",type,item);
                switch (type) {
                    case "bgwl_bgsl":{
                        let str=item.bgsl+"";
                        let arr=["."];
                        for(let a of arr){
                            if(str.indexOf(a)>-1){
                                item.bgsl=0;
                            }
                        }
                        // let bghsl=item.sl*1+item.bgsl*1;
                        /*if(bghsl<0){
                            item.bgsl=-item.sl;
                        }*/
                        item.bghsl=item.sl*1+item.bgsl*1;
                        break;
                    }
                    case "bgfy_bged":{
                        item.bghfy=item.bgqje*1+item.bged*1;
                        break;
                    }
                    case "bgrg_bggzbl":{
                        let bg={max:0,min:-item.sygzbl};
                        if(item.bggzbl>bg.max){
                            item.bggzbl=bg.max;
                        }
                        if(item.bggzbl<bg.min){
                            item.bggzbl=bg.min;
                        }
                        item.bghsybl=item.bggzbl*1+item.sygzbl*1;
                        break;
                    }
                }
                this.calcBgjg();
            },
            dataBlur(item,name,header){
                this.console.start("dataBlur");
                let type=name+"_"+header.field;
                this.console.log("dataBlur",type,item,item[header.field]);
                let xmid=this.bgcx.detailId;
                let copy=this.bgcx[name].copy[header.field];
                let list=[];
                let select=fco.open().select();
                // let werks=this.bgcx.xmxx.werks;
                switch (type) {
                    case "bgwl_wlmc":{
                        break;
                    }
                    case "bgfy_fymc":{
                        if(item.isFykfy === true){
                            let fykfyOptions = this.bgcx.bgfy.fykfyOptions;
                            if(fykfyOptions[item.fymc]){
                                list=[{
                                    name: item.fymc,
                                    cbys: fykfyOptions[item.fymc],
                                    je: 0,
                                    bgqje: 0,
                                    bghje: 0
                                }];
                            }
                        }else{
                        list=select.from("fyjh").where(`xmxx='${xmid}' and is_deleted=0 and name='${item.fymc}'`).list();
                        }
                        break;
                    }
                    case "bgrg_xmzymc":{
                        list=select.from("xmzy").where(`xm='${xmid}' and is_deleted=0 and name='${item.xmzymc}'`).list();
                        break;
                    }
                    case "bgrg_cpxmc":{
                        list=select.from("xmcpx").where(`xm='${xmid}' and is_deleted=0 and name='${item.cpxmc}'`).list();
                        break;
                    }
                }
                if(list.length>0){
                    this.copyFinished(copy,type);
                    fus.copyObject(list[0],item,copy);
                }else{
                    for(let cp of copy.fields){
                        let cps=cp.split("@");
                        let f=cp;
                        if(cps.length>1){
                            f=cps[1];
                        }
                        item[f]="";
                    }
                }
                if(name=="bgwl"){
                    this.calcBgjg();
                }
                this.console.end("dataBlur");
            },
            copyFinished(copy,type){
                this.console.log("copyFinished",type);
                // let xmid=this.bgcx.detailId;
                switch (type) {
                    case "bgrg_xmzymc":
                    case "bgrg_cpxmc":{
                        copy.copied=(item)=>{
                            if(item.cpx!=""&&item.zymc!=""){
                                fco.open().select().from("rztbhz")
                                .sql(`select (100-ifnull(ytbzb,0)-ifnull(cshtbbl,0)-ifnull(bgbl,0)) as sygzlbl from cpxzybghz where  zymc = '${item.zymc}' and xmcpx= '${item.cpx}' and is_deleted = '0' order by createdate desc limit 1`);
                                let hz=fco.getOne();
                                if(hz){
                                    item.sygzbl=hz.sygzlbl;
                                }else{
                                    item.sygzbl=100;
                                }
                                item.bghsybl=item.sygzbl*1+item.bggzbl*1;
                            }
                        };
                        break;
                    }
                    case "bgfy_fymc":{
                        copy.copied=(item)=>{
                            item.bghfy=item.bgqje*1+item.bged*1;
                            if(item.isFykfy === true){
                                if(item.je === undefined || item.je === null || item.je === ""){
                                    item.je = 0;
                                }
                                if(item.bgqje === undefined || item.bgqje === null || item.bgqje === ""){
                                    item.bgqje = 0;
                                }
                            }
                        };
                        break;
                    }
                    case "bgwl_wlmc":{
                        copy.copied=(item)=>{
                            item.bghsl=item.sl*1+item.bgsl*1;
                        };
                        break;
                    }
                    case "bgwl_xmwl":{
                        copy.copied=(item)=>{
                            item.sl=0;
                            item.bghsl=item.sl*1+item.bgsl*1;
                            item.wlsx="项目物料";
                        };
                        break;
                    }
                }
            },
            addBgmx(type,n=1,format=()=>{}){
                let xmxxdqlcb = this.bgcx.xmxx.dqlcb;
                let xmid = this.bgcx.xmxx.xmbh;
                let ymxzbs = this.bgcx.xmxx.ymxzbs;

                if((xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成' ) && xmid !='a0120235F4A1DC3eqHdW' && type =='bgwl')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }
                if(ymxzbs=='试点项目' && type !='bgwl')
                {
                    this.warnMsg("试点项目先通过SAP变更人工、费用！");
                    return;
                }

                this.console.log("addBgmx",type,n,typeof format);
                let empty=this.bgcx[type].empty;
                for(let i=0;i<n;i++){
                    let newData={...empty};
                    format(newData,i);
                    this.bgcx[type].data.push(newData);
                }
            },
            addFykfy(){
                let xmxxdqlcb = this.bgcx.xmxx.dqlcb;
                let xmid = this.bgcx.xmxx.xmbh;
                let ymxzbs = this.bgcx.xmxx.ymxzbs;

                if((xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成' ) && xmid !='a0120235F4A1DC3eqHdW')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }
                if(ymxzbs=='试点项目')
                {
                    this.warnMsg("试点项目先通过SAP变更人工、费用！");
                    return;
                }
                this.bgcx.select.type="bgfy_fykfy";
                this.bgcx.select.header=this.bgcx.bgfy.select.fykfy.header;
                this.bgcx.select.single=this.bgcx.bgfy.select.fykfy.single;
                this.bgcx.select.show=true;
                this.bgcx.select.title=this.bgcx.bgfy.select.fykfy.title;
            },
            addXmwl(){
                let xmxxdqlcb = this.bgcx.xmxx.dqlcb;
                let xmid = this.bgcx.xmxx.xmbh;
                
                

                if((xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成' ) && xmid !='a0120235F4A1DC3eqHdW')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }

                this.bgcx.select.type="bgwl_xmwl";
                this.bgcx.select.header=this.bgcx.bgwl.select.xmwl.header;
                this.bgcx.select.single=this.bgcx.bgwl.select.xmwl.single;
                this.bgcx.select.show=true;
                this.bgcx.select.title=this.bgcx.bgwl.select.xmwl.title;
                this.addBgmx("bgwl",1,(data)=>{
                    data.isPzgl=true;
                });
                this.bgcx.bgwl.index=this.bgcx.bgwl.data.length-1;
            },
            removeBgmx(r,type){
                this.bgcx[type].data.splice(r,1);
                this.calcBgjg();
            },
            doCancel(){
                fus.closeDialog("新建变更查询");
            },
            showBtn(name){
                return name=="bgwl";
            },
            addFb(){
                let ymxzbs = this.bgcx.xmxx.ymxzbs;
                let xmxxdqlcb = this.bgcx.xmxx.dqlcb;
                if(ymxzbs=='试点项目')
                {
                    this.warnMsg("试点项目先通过SAP变更增加分包！");
                    return;
                }
                if(xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }
                this.bgcx.fb.show=true;
                this.bgcx.fb.data={...this.bgcx.fb.empty};
            },
            fb2bgwl(fb){
                this.console.start("fb2bgwl");
                let bgwl={pzglData:fb,isPzgl:true,bgjg:{type:"分包",je:fb.fbjg}};
                fus.copyObject(fb,bgwl,{fields:["name@wlmc","sl","bgsl","bghsl","fbjg","fbsm","cgz@cgzz","zxsj","cbys","wlz","slv","wlsx","bz"]})
                bgwl.bgsl = "1";
                this.bgcx.bgwl.data.push(bgwl);
                this.console.end("fb2bgwl");
            },
            createFb(){
                let user=this.getBaseObject();
                let fb={...this.bgcx.fb.data,...user,xmxx:this.bgcx.detailId,wlsx:"分包"};
                let items=this.bgcx.fb.items;
                let length=this.bgcx.fb.length;
                for(let n=1;n<=length;n++){
                    let item=items['f'+n];
                    if(item.required){
                        if(fb[item.field]==""){
                            this.warnMsg(item.label+"为必填项！");
                            return false;
                        }
                    }
                }
                this.bgcx.fb.show=false;
                this.fb2bgwl(fb);
                this.calcBgjg();
            },
            savePzgl(){
                this.console.start("savePzgl");
                let items=this.bgcx.bgwl.data;
                let list=[];
                let listNew=[];
                for(let item of items){
                    if(item.pzglData){
                        item.pzglData.spzt='审批中';
                        item.pzglData.CCObjectAPI="pzgl";
                        item.pzglData.htbh=item.htbh;
                        item.pzglData.cpx=item.cpx;
                        item.pzglData.wlzcb=item.wlzcb;
                        item.pzglData.wlsycb=item.wlzcb;
                        item.pzglData.sjbm=item.sjbm;
                        item.pzglData.ysj=item.ysj;

                        // item.pzglData.bgsl=item.pzglData.jhjhsj;
                        if(item.bgjg.type == '新增物料' || (item.bgjg.type == '分包' && item.bgsl>0 )){
                            item.pzglData.sl=0;
                            if((item.pzglData.wlbh == '9000000005' || item.pzglData.wlbh == '9000000006' ) && item.fbwlmc != '' && item.fbwlmc != undefined  && item.fbwlmc != null  ){
                                item.pzglData.name = item.fbwlmc;

                            }

                           listNew.push(item.pzglData);
                        }
                        list.push(item.pzglData);
                    }
                }
                // if(list.length==0){
                //     throw "配置管理没有数据";
                // }
                if(listNew.length >0 ) {
                  let flag=fco.open().insert("pzgl").values(listNew).execute();
                  let result={result:flag};
                  this.console.log("savePzgl.pzgl",listNew);
                  if(result.result){
                    let i=0;
                    for(let item of items){
                      if(item.isPzgl){
                        item.pzgl=listNew[i++].id;
                      }
                    }
                    this.console.log("savePzgl.bgwl",items);
                  }
                  this.console.end("savePzgl");
                }

            },
            validate(){
                let that=this;
                return {
                    base(){
                        let items=that.bgcx.base.items;
                        let data=that.bgcx.base.data;
                        let length=that.bgcx.base.length;
                        that.console.log("validate.base",JSON.stringify(data));
                        for(let n=1;n<=length;n++){
                            let item=items['f'+n];
                            let val=data[item.field];
                            if(item.required){
                                if(val==""){
                                    that.warnMsg(item.placeholder);
                                    that.bgcx.tab="base";
                                    return false;
                                }
                            }
                        }
                        return true;
                    },
                    bgmx(mx){
                        let test=()=>{return "";};
                        let items=that.bgcx[mx].header;
                        let data=that.bgcx[mx].data;
                        that.console.log("validate."+mx,JSON.stringify(data));
                        let title=that.bgcx[mx].label;
                        let actions={input:"输入",number:"输入",select:"选择",search:"选择",date:"选择",file:"选择"};
                        for(let item of items){
                            let field=item.field;
                            let label=item.label;
                            let type=item.type||"input";
                            let required=item.required;
                            let validate=item.validate||test;
                            for(let obj of data){
                                let val=obj[field];
                                if(required){
                                    if(val== undefined || val==""){
                                        that.warnMsg(`请${actions[type]}${title}的${label}`);
                                        that.bgcx.tab=mx;
                                        return false;
                                    }
                                }
                                let err=validate(val,obj);
                                if(err!=""){
                                    that.warnMsg(err);
                                    that.bgcx.tab=mx;
                                    return false;
                                }
                            }
                        }
                        return true;
                    }
                };
            },
            showImp(){

                let xmxxdqlcb = this.bgcx.xmxx.dqlcb;

                if((xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成' ))
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }

                let excel=this.bgcx.bgwl.excel;
                excel.show=true;
                excel.errors=[];
                excel.data.list=[];
                excel.data.percent.value=0;
                excel.data.percent.text="正在准备导入";
            },
            readExcel(file){
                let excel=this.bgcx.bgwl.excel;
                excel.errors=[];
                let headers=excel.headers;
                let data=excel.data;
                let werks=this.bgcx.xmxx.werks;
                let xmid=this.bgcx.xmxx.xmbh;
                let query=fco.open2.query;
                let validate=()=>{
                    data.percent.value=95;
                    data.percent.text="正在验证数据...";
                    query.reset();
                    for(let i=0;i<data.list.length;i++){
                        let item=data.list[i];

                        if(!item.wlbm){
                            excel.errors.push(`第${i+2}行【物料编码】不能为空。`);
                        }
                        if(item.pzgl){
                            let tj=`xmxx='${xmid}' and (spzt<>'审批中' or spzt is null) and p.is_deleted=0 and p.id='${item.pzgl}'`;
                            query.sql(`select p.*,w.SBDKZ sbdkz,w.STPRS_1 gccb,i.listprice as biaozhunjiage,ifnull(pro.wgplx,pro.sblx)  as prosblx from pzgl p  left join product pro on p.wlbh = pro.cpdm and pro.is_deleted = '0' and pro.cpdm not like '900000000%' left join  wlgc  w on w.wlmc= pro.id and w.is_deleted ="0" and w.werks='${werks}' left join pricebookitem i on i.productid = pro.id  where ${tj}`).table("pzgl").key("pzgl"+i);
                        }else{

                                if(item.wlbm){  

                                query.sql("select p.*,w.SBDKZ sbdkz,w.STPRS_1 gccb,item.listprice as biaozhunjiage,case gcsyfl when '1' then '外购品' else  ifnull(p.wgplx,p.sblx) end as prosblx from product p left join wlgc w on w.wlmc = p.id left join pricebookitem item on item.productid = p.id "+
                                    `where p.is_deleted=0 and ((p.sblx ='自产品' and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='') and w.werks=${werks}) or `+
                                    `(p.sblx ='外购品' and (p.wgplx ='外购品' or p.wgplx ='ODM/OEM')  and w.STPRS_1!=0 and w.werks=${werks}) or (p.sblx ='外购品' and p.wgplx !='外购品' and item.listprice!=0 and`+
                                    `(p.syxhbm is null or p.syxhbm='') and w.werks=${werks}) or (p.gcsyfl = '1'  and w.STPRS_1!=0 and w.werks=${werks} )  or (P.cpdm like 'D%') )  and cpdm='${item.wlbm}'`
                                    )
                                    .table("product").key("cp"+i);
 

                            }
                        }
                    }
                    query.execute();
                    for(let i=0;i<data.list.length;i++){
                        let item=data.list[i];
                        

                        if(query.result["cp"+i]&&(query.result["cp"+i].one.id =="" || query.result["cp"+i].one.id == undefined || query.result["cp"+i].one.id == null )){
                            excel.errors.push(`第${i+2}行物料不存在。`);
                        }
                        // let pzgl=query.result["pzgl"+i].one;
                        if(query.result["pzgl"+i]){
                            let pzgl = query.result["pzgl"+i].one;
                            this.$set(item, "bgjg", {type:"配置管理",bzjg:pzgl.gccb,cglx:pzgl.prosblx,sj:pzgl.biaozhunjiage});
                            if(pzgl.id =="" || pzgl.id == undefined || pzgl.id == null ){
                                excel.errors.push(`第${i+2}行配置管理与当前项目不匹配。`);
                                
                            }else{
                                let wl1=item.wlmc+item.wlbm;
                                let wl2=pzgl.name+pzgl.wlbh;
                                if(wl1!=wl2){
                                    excel.errors.push(`第${i+2}行物料信息与配置管理ID不匹配。`);
                                }
                            }
                        }else{
                            item.sl =0;
                            item.wlsx ="项目物料";
                            item.wlmc =query.result["cp"+i].one.name;
                            this.$set(item, "isPzgl", true);
                            this.$set(item, "bgjg", {type:"新增物料",bzjg:query.result["cp"+i].one.gccb,cglx:query.result["cp"+i].one.prosblx,sj:query.result["cp"+i].one.biaozhunjiage});
                            this.$set(item, "pzglData", {wlsx:"项目物料",name:query.result["cp"+i].one.name,cglx:query.result["cp"+i].one.prosblx,matkl:query.result["cp"+i].one.matkk,
                            wlbh:query.result["cp"+i].one.cpdm,dw:query.result["cp"+i].one.vrkme,
                            jhjhsj:query.result["cp"+i].one.cgzq,gg:query.result["cp"+i].one.groes,shsj:query.result["cp"+i].one.webaz
                            });

                        }
                    }

                };
                let end=()=>{
                    if(excel.errors.length==0){
                        data.percent.value=100;
                        data.percent.text="数据验证通过";
                        for(let obj of data.list){
                            obj.bghsl=obj.sl*1+obj.bgsl*1;
                        }
                    }else{
                        data.percent.value=99;
                        data.percent.text="数据验证不通过，请修改后再导入";
                    }
                };3
                let warn=(msg)=>{
                    excel.errors.push(msg);
                };
                fus.excelToJson(file).headers(headers).data(data).execute([validate,end],warn);
            },
            downTemp(){
                let xmid=this.bgcx.xmxx.xmbh;
                let query=fco.open2.query;
                // let columns=this.bgcx.bgwl.copy.wlmc.fields.join();
                // columns=columns.replaceAll("@"," as ");
                query.sql(`select id ,sl,name,wlbh from pzgl where xmxx='${xmid}' and (spzt<>'审批中' or spzt is null) and is_deleted=0 and wlsx='项目物料' and sl <> 0 and (kzear !='X' or kzear is  null) `)
                    .table("pzgl").key("pzgl").reset();
                query.execute();
                let list=query.result.pzgl.list;
                // list=[];
                let data=[];
                let headers=this.bgcx.bgwl.excel.headers;
                headers=[
                    {
                        field:"id",
                        label:"配置管理ID",
                    },
                    {
                        field:"wlbh",
                        label:"物料编码",
                    },
                    {
                        field:"name",
                        label:"物料名称",
                    },
                    {
                        field:"sl",
                        label:"数量",
                    },
                    {
                        field:"bgsl",
                        label:"变更数量",
                    },
                    
                ];
                for(let item of list){
                    let obj={};
                    for(let head of headers){
                        obj[head.label] = item[head.field];
                        // obj[head.label] = "";

                    }
                    data.push(obj);
                    // break;
                }
                let sheets=[
                    {
                        name:"变更物料模板",
                        data:data,
                    }
                ];
                fus.excel("变更物料模板").sheets(sheets).exp();
            },
            impBgwl(){
                let excel=this.bgcx.bgwl.excel;
                if(excel.errors.length>0){
                    this.warnMsg("导入数据有错误！");
                }else{
                    let list=excel.data.list;
                    if(list.length==0){
                        this.warnMsg("未导入任何数据");
                    }else{
                        // this.bgcx.bgwl.data=this.bgcx.bgwl.data.concat(list);
                        this.bgcx.bgwl.data=list;
                        excel.show=false;
                    }
                }
            },
            calcBgjg(){

                let price= {value:0};
                let bgwl=this.bgcx.bgwl.data;
                let wgpzj = 0;
                let zcpzj = 0;
                //先计算自产换外购还是外购换资产

                for(let wl of bgwl){
                    if(wl.bgjg){
                        let cglx=wl.bgjg.cglx||"外购品";
                        let bgsl=wl.bgsl;
                        let wlbm9005=wl.wlbm;
                        let sj=wl.bgjg.sj||0;
                        let bzjg=wl.bgjg.bzjg||0;
                        let wlzcb=wl.wlzcb||0;
                        let wlsx=wl.wlsx;
                        let matkl=wl.matkl;

                        if(cglx != "外购品" && cglx != "ODM/OEM" )
                        {
                            cglx = "自产品";

                        }else{
                            cglx = "外购品";

                        }
                        
                        if( wlbm9005=="3200020269" || wlbm9005 ==  "3200022191" || wlbm9005 ==  "3200011843")
			            {
			                cglx = "外购品";
			                
			            }
			            
			            if(this.istxysj(wlbm9005,matkl) && wl.ysj !=null && wl.ysj !=undefined  && wl.ysj !=""  && wl.ysj !="0.0" && wl.ysj !="0" && wl.ysj !="0.00" ){
                            bzjg=wl.ysj/1.13;
                            wl.bgjg.bzjg=wl.ysj/1.13;
                        }

                        if(wlbm9005=="3200058064")
			            {
			                cglx = "自产品";
			                sj = 2500;
                            wl.bgjg.sj= 2500; 
			            }

                        if("项目物料"==wlsx){
			                if("自产品" == cglx  && sj > 0)
			                {
			                    zcpzj = zcpzj + bgsl * sj * 1;
                                console.log("自产品物料"+wlbm9005 +"&"+ bgsl * sj * 1);
			                }
			                else
			                {
			                    wgpzj = wgpzj + bgsl * bzjg * 1;
                                console.log("外购品物料"+wlbm9005 +"&"+ bgsl * bzjg * 1);
			                }

                            if(wlbm9005=="9000000005"||wlbm9005=="9000000006"){
                                //外部采购：取标准价
                                wgpzj = wgpzj + wlzcb*bgsl*1;
                            }


			            }   
			            if("分包"==wlsx){
			                let je=wl.bgjg.je||0;
                            if(wgpzj.bgsl==0){
                                let fbbgje=wl.fbbgje||0;
                                wgpzj = wgpzj +Number(fbbgje);
                            }else{
                                wgpzj = wgpzj + bgsl * je  * 1;
                            }
                            
			                
			            } 

                    }
                }

                console.log("外购品总计="+wgpzj+"；自产品总计="+zcpzj);
                for(let wl of bgwl){
                    if(wl.bgjg){
                        // calcBgwl(wl.bgjg,price);
                        // this.console.log("calcBgjg.bgwl",wl.bgjg,price);
                      this.console.log("calcBgjg.calcBgwl",JSON.stringify(wl.bgjg),price.value);
                      let type=wl.bgjg.type;
                      let cglx=wl.bgjg.cglx||"外购品";
                      if(cglx != "外购品"&& cglx != "ODM/OEM")
                      {
                          cglx = "自产品";
                      }else{
                          cglx = "外购品"
                      }
                      
                      let bgsl=wl.bgsl;
                      let wlbm9005=wl.wlbm;
                      let sj=wl.bgjg.sj||0;
                    //   let cpxzpczk=wl.bgjg.zcpzk||60;
                      let cpxzcpzk=this.bgcx.xmcpxzcpzk.data[wl.htbh+ '-'+ wl.cpx]||60;
                      if(type=="新增物料"){
                        if(cglx){
                          let bzjg=wl.bgjg.bzjg||0;
                          let wlzcb=wl.wlzcb||0;
                        if(wlbm9005=="3200020269" || wlbm9005 ==  "3200022191" || wlbm9005 ==  "3200011843")
			            {
			                cglx = "外购品";
			                
			            }


                          if(cglx=="自产品"){
                            //判断采购类型（cglx）,自制生产：标准价*60%
                            if(cpxzcpzk>100){
                                cpxzcpzk = 100;
                            }

                            if(zcpzj >= 0 && wgpzj >= 0)
                            {
                                if(cpxzcpzk < 60){
                                    cpxzcpzk = 60;
			    				}
			    					
                                if(cpxzcpzk > 100)
                                {
                                    cpxzcpzk = 100;
                                }
                            }else if(zcpzj <= 0 && wgpzj <= 0)
                            {
                                if(cpxzcpzk > 60 || cpxzcpzk < 0 ){
                                    cpxzcpzk = 60;
			    				}

                            }else if(zcpzj < 0 && wgpzj > 0)
                            {
                                if(cpxzcpzk > 60 || cpxzcpzk < 0 ){
                                    cpxzcpzk = 60;
			    				}

                            }
                            else if(zcpzj > 0 && wgpzj < 0)
                            {
                                if(cpxzcpzk < 60){
                                    cpxzcpzk = 60;
			    				}
			    					
                                if(cpxzcpzk > 100)
                                {
                                    cpxzcpzk = 100;
                                }

                            }

                            price.value+=sj*cpxzcpzk*bgsl/100

                            console.log("自产品="+wlbm9005, sj*cpxzcpzk*bgsl/100);
                          }else if(cglx=="外购品" && wlbm9005!="9000000005" && wlbm9005!="9000000006"){
                            //外部采购：取标准价
                            price.value+=bzjg*bgsl;
                            console.log("外购品="+wlbm9005, bzjg*bgsl);
                          }else if(wlbm9005=="9000000005" || wlbm9005=="9000000006" ){
                            //外部采购：取标准价
                            price.value+=wlzcb*bgsl;
                          }
                          else if(type=="分包"){
                                let je=wl.bgjg.je||0;
                                price.value+=je*1;
                            }  
                        }
                      }else if(type=="配置管理"){
                        if(cglx){
                          let bzjg=wl.bgjg.bzjg||0;
                        
                        let wlzcb=wl.bgjg.wlzcb||0;
                        if(wlbm9005=="3200020269" || wlbm9005 ==  "3200022191" || wlbm9005 ==  "3200011843")
			            {
			                cglx = "外购品";
			                
			            }

                        if(cglx=="自产品"){
                            if(sj==0)
                            {
                                sj=wl.bgjg.bzjg||0;
                            }

                            if(zcpzj >= 0 && wgpzj >= 0)
                            {
                                if(cpxzcpzk < 60){
                                    cpxzcpzk = 60;
			    				}
			    					
                                if(cpxzcpzk > 100)
                                {
                                    cpxzcpzk = 100;
                                }
                            }else if(zcpzj <= 0 && wgpzj <= 0)
                            {
                                if(cpxzcpzk > 60 || cpxzcpzk < 0 ){
                                    cpxzcpzk = 60;
			    				}

                            }else if(zcpzj < 0 && wgpzj > 0)
                            {
                                if(cpxzcpzk > 60 || cpxzcpzk < 0 ){
                                    cpxzcpzk = 60;
			    				}

                            }
                            else if(zcpzj > 0 && wgpzj < 0)
                            {
                                if(cpxzcpzk < 60){
                                    cpxzcpzk = 60;
			    				}
			    					
                                if(cpxzcpzk > 100)
                                {
                                    cpxzcpzk = 100;
                                }

                            }

                            
                            price.value+=sj*cpxzcpzk*bgsl/100
                            console.log("自产品="+wlbm9005, sj*cpxzcpzk*bgsl/100);
                            // console.log(row)
                          }else if(cglx=="外购品" && wlbm9005!="9000000005" && wlbm9005!="9000000006"){
                            //外部采购：取标准价
                            price.value+=bzjg*bgsl;
                            console.log("外购品="+wlbm9005, bzjg*bgsl);
                          }else if(wlbm9005=="9000000005" || wlbm9005=="9000000006" ){
                            //外部采购：取标准价
                            price.value+=wlzcb*bgsl;
                          }
                        }
                      }else if(type=="分包"){
                        let je=wl.bgjg.je||0;
                        

                            if(bgsl==0 || bgsl=="0" ){
                                let fbbgje=wl.fbbgje||0;

                                price.value+=Number(fbbgje);

                            }else{

                                price.value+=je*bgsl;

                            }

                      }
                    }
                }
                let bgfy=this.bgcx.bgfy.data;
                for(let fy of bgfy){
                    price.value+=fy.bged*1;
                    this.console.log("calcBgjg.bgfy",price);
                }
                let calcBgrg=(rg,price)=>{
                    let zyzb=(rg.zyzb||0)*1;
                    let cpxcb=(rg.cpxyjzcb||0)*1;
                    let bgbl=rg.bggzbl*1;
                    price.value+=(zyzb*cpxcb*bgbl/100/100);
                    this.console.log("calcBgjg.bgrg",`${zyzb}*${cpxcb}*${bgbl}`,price);
                };
                let bgrg=this.bgcx.bgrg.data;
                for(let rg of bgrg){
                    calcBgrg(rg,price);
                }
                let value="核价不变";
                if(price.value<0){
                    value="核价降低";
                }else if(price.value>0){
                    value="核价增加";
                }
                console.log("总计="+price.value);
                this.console.log("calcBgjg.bgjg",price.value,value);
                this.bgcx.bgjg=value;
            },
            saveBgcx(){
                //fco.beginTest();
                this.console.start("saveBgcx");
                //设置所有人
                let insert=this.getBaseObject();
                let xmxx=this.bgcx.xmxx;
                let setOwner=(list)=>{
                    for(let item of list){
                        for(let f in insert){
                            item[f]=insert[f];
                        }
                        fus.copyObject(xmxx,item,{fields:["xmxx@xmbh","xmmc"]});
                    }
                };
                //保存变更查询
                let bgcx=this.bgcx.base.data;
                setOwner([bgcx]);
                bgcx.CCObjectAPI="bgcx";
                let flag=fco.open().insert("bgcx").value(bgcx).execute();
                let result={result:flag};
                this.console.log("saveBgcx.base",bgcx);
                if(!result.result){
                    this.errorMsg("保存基本信息失败"+this.formatMsg(result.returnInfo));
                    return false;
                }
                //保存变更人工
                let bgrg=this.bgcx.bgrg.data;
                this.console.log("saveBgcx.bgrg",bgrg.length);
                if(bgrg.length>0){
                    setOwner(bgrg);
                    for(let rg of bgrg){
                        rg.cb=bgcx.id;
                        rg.CCObjectAPI="xmrg";
                    }
                    result={result:fco.open().insert("xmrg").values(bgrg).execute()};
                    this.console.log("saveBgcx.bgrg",bgrg);
                    if(!result.result){
                        this.errorMsg("保存变更人工失败"+this.formatMsg(result.returnInfo));
                        return false;
                    }
                }
                //保存变更费用
                let bgfy=this.bgcx.bgfy.data;
                this.console.log("saveBgcx.bgfy",bgfy.length);
                if(bgfy.length>0){
                    setOwner(bgfy);
                    for(let fy of bgfy){
                        fy.cbbg=bgcx.id;
                        fy.CCObjectAPI="xmfy";
                    }
                    result={result:fco.open().insert("xmfy").values(bgfy).execute()};
                    this.console.log("saveBgcx.bgfy",bgfy);
                    if(!result.result){
                        this.errorMsg("保存变更费用失败"+this.formatMsg(result.returnInfo));
                        return false;
                    }
                }
                //保存变更物料
                let bgwl=this.bgcx.bgwl.data;
                this.console.log("saveBgcx.bgwl",bgwl.length);
                if(bgwl.length>0){
                    setOwner(bgwl);
                    for(let wl of bgwl){
                        wl.bgcx=bgcx.id;
                        wl.CCObjectAPI="xmwl";
                    }
                    this.savePzgl();
                    result={result:fco.open().insert("xmwl").values(bgwl).execute()};
                    this.console.log("saveBgcx.bgwl",bgwl);
                    if(!result.result){
                        this.errorMsg("保存变更物料失败"+this.formatMsg(result.returnInfo));
                        return false;
                    }else{
                        let spz=[];
                        for(let item of bgwl){
                            if(item.pzgl){
                                spz.push({id:item.pzgl,spzt:"审批中",bgsl:item.bgsl,CCObjectAPI:"pzgl"});
                            }
                        }
                        fco.open().update("pzgl").set().list(spz).execute(true);
                    }
                }
                this.console.end("saveBgcx");
                //fco.endTest();
                return true;
            },
            doApproval(){
                this.isButtonDisabled = true;
                let flag=this.validate().base();
                if(!flag){
                    this.isButtonDisabled = false;
                    return ;
                }



                let checks=["bgrg","bgfy","bgwl"];
                for(let item of checks){
                    flag=this.validate().bgmx(item);
                    if(!flag){
                        this.isButtonDisabled = false;
                        return ;
                    }
                }

                let bgwl=this.bgcx.bgwl.data;
                this.console.log("saveBgcx.bgwl",bgwl.length);
                if(bgwl.length>0){
                    let hang = 0;
                    for(let wl of bgwl){
                        let wlfhsl = wl.fhsl||0;
                        let wlsl = wl.sl;
                        let wlenmng = wl.enmng||0;
                        let wlbghsl = wl.bghsl;
                        hang = hang + 1;
                        if(wlsl>0)
                        {
                            if(wlenmng>0)
                            {   
                                if(wlbghsl < wlenmng)
                                {
                                    this.isButtonDisabled = false;
                                    this.warnMsg("第"+hang+"行，变更后数量不允许小于提货数量");

                                    return ;

                                }else if(wlbghsl < wlfhsl){
                                    this.isButtonDisabled = false;
                                    this.warnMsg("第"+hang+"行，变更后数量不允许小于申请发货数量，变更先修改发运计划。");
                                    return ;

                                }

                            }else{
                                if(wlbghsl < wlfhsl && wlfhsl>0)
                                {
                                    this.isButtonDisabled = false;
                                    this.warnMsg("第"+hang+"行，变更后数量不允许小于申请发货数量，变更先修改发运计划。");
                                    return ;
                                }
                            }

                            if(wlbghsl<0){
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+hang+"行，变更数量后数量不能小于0，系统不允许直接从正数物资修改为负数物资。");
                                return ;
                            }

                        }

                        if(wlsl<0 && wlbghsl>0){
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+hang+"行，变更数量后数量不能大于0，系统不允许直接从负数物资修改为正数物资。");
                                return ;
                        }

                        if(wlsl==0 && this.istxysj( wl.wlbm,wl.matkl) && (wl.ysj ==undefined || wl.ysj<0.01 || wl.ysj =="")){
                              this.isButtonDisabled = false;
                                this.warnMsg("第"+hang+"行，必须正确填写预算价。");
                                return ;
                        }

                        let wlwlsx = wl.bgjg.type||"";
                        if(wlwlsx =='分包')
                        {
                            if(wlsl >0 && wlbghsl < 0)
                            {
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+hang+"行，分包变更后数量不允许小于0。");
                                return ;
                            }
                            if(wlsl >0 && wlbghsl > 1)
                            {
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+hang+"行，分包变更后数量不允许大于0。");
                                return ;
                            }
                            let fbbgje = wl.fbbgje||0;
                            if(wlsl >0 && wlbghsl == 1 && fbbgje==0)
                            {
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+hang+"行，分包变更数量为0时，必须填写分包变更金额。");
                                return ;
                            }
                            let rksl = wl.rksl||0;
                            if(wlsl >0 && wlbghsl == 1 )
                            {
                                let fbjg = wl.bgjg.je||0;
                                let yrkje = Number(fbjg)*Number(rksl);
                                let bghje = Number(fbjg)+Number(fbbgje);
                                if(yrkje>bghje){
                                    this.warnMsg("第"+hang+"行，分包变更后金额("+bghje+")，必须大于已入库金额("+yrkje+")。");
                                    this.isButtonDisabled = false;
                                    return ;
                                }
                                
                            }

                            if(wlsl >0 && wlbghsl == 0 )
                            {
                                if(rksl>0){
                                    this.warnMsg("第"+hang+"行，已生成采购订单并办理部分入库数据，不允许直接变更删除。");
                                    this.isButtonDisabled = false;
                                    return ;
                                }
                                
                            }

                            // if(wlsl >0 && wlbghsl == 0 )
                            // {
                                
                            //     this.warnMsg("第"+hang+"行，已生成采购订单，不允许直接变更删除。");
                            //     this.isButtonDisabled = false;
                            //     return ;
                                
                                
                            // }

                        }

                        if(wlwlsx !=='分包' && wlsl==wlbghsl){
                            this.isButtonDisabled = false;
                            this.warnMsg("第"+hang+"行，变更数量未能为0。");
                            return ;
                        }
                        
                        

                    }

                }
                


                this.bgcx.loading=true;
                //fcs.beginTest();
                if(this.saveBgcx()){
                    let id=this.bgcx.base.data.id;
                    let flag=fco.callJava().class("bgcxUtil").method("submitBeforeMethod").params().string(id).send();
                    if(flag){
                        this.successMsg("提交审批成功！");
                        this.doCancel();
                        this.bgcx.loading=false;
                        this.isButtonDisabled = false;
                        fus.refreshList();
                    }else{
                        let err=msg=>{
                            this.errorMsg("提交审批失败"+this.formatMsg(msg));
                        };
                        fco.msg(err);
                        this.bgcx.loading=false;
                        
                    }
                }
                fco.open().log().save();
            },
            fbmc2fblx(){
                let fb=this.bgcx.fb.data;
                let xmfbf={
                    "安装施工分包":"项目分包费",
                    "维修分包":"项目分包费",
                    "服务分包":"项目分包费",
                    "工程设计分包":"项目分包费"
                };
                if(xmfbf[fb.name]){
                    fb.wlz="项目分包费";
                }else{
                    fb.wlz="项目分包料";
                }
            },
            dataChange(name,header,data){
                let type=name+"_"+header.field;
                let value=data[header.field];
                this.console.log("dataChange",type,value);
                if(type=="fb_name"){
                    let items=this.bgcx.fb.items;
                    for(let f in items){
                        if(items[f].field=="fbsm"){
                            items[f].required=value.indexOf("关联交易")==-1;
                        }
                    }
                    this.fbmc2fblx();
                }
            },
            cpxOptions(row){
              if(row.htbh){
                    let xmid=this.bgcx.detailId;
                let cpxList = fco.open().select().from("xmcpx").sql(`select * from xmcpx where xm = '${xmid}' and htbh = '${row.htbh}' and is_deleted = 0`);
                let cpxOptions = [];
                for(let i in cpxList){
                    console.log(cpxList[i].name)
                    cpxOptions.push(cpxList[i].name)
                }
                return cpxOptions;
              }
              
            },
            formatMsg(msg){
                let str="";
                if(msg){
                    str="："+msg;
                }
                return str;
            },
            getBaseObject(type="insert"){
                let userId=this.bgcx.userId;
                if(type=="update"){
                    return {lastmodifybyid:userId};
                }
                return {ownerid:userId,createbyid:userId,lastmodifybyid:userId};
            },
            testLog(){
                let location = top.location;
                if(location.hostname=="localhost"){
                    this.console=console;
                    this.console.start=m=>{
                        this.console.warn("<=============start "+m);
                    };
                    this.console.end=m=>{
                        this.console.warn(m+" end=============>");
                    };
                    this.test.show=true;
                }
                window.fengerVue=this;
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
            },
            // istxysj(wlbh,matkl) {
            //   let sftxysj = false;
            //   let ysjwlh ="1200099153,1200498581,1200626834,1200626835,1200585128,1200212364,1200212363,2140900320,1200489529,1200608130,1200608131,1200329054,1200608132,1200603206,1200608133,1200603195,1200603213,1200450550,1200603214,1200366736,1200374726,1200367825,1200367824,141000195,2141000502,1200081905,1200409981,2141000523,2141000525,2140900252,2140900253,1200071002,1200098646,2141000232,2141000289,1200286538,2141000343,1200286539,2141000310,2141000312,1200071959,1200070693,2141200759,2141200199,1200071618,1200120654,2030100316,2030100318,1200071958,2141200175,2141200090,2141200046,1200368323,1200155304,1200071534,2141000266,2141000501,1200081906,1200337709,2141000316,1200071744,1200071745,1200144755,1200080541,2141200695,2141200792,2141200197,1200341448,1200155301,1200216142,1200155300,1200144756,1200114007,2141200801,1200335788,1200144753,1200144754,1200364963,1200147056,1200070694,1200412975,1200393022,2141000197,1200409985,1200252922,1200412842,1200407533,1200084793,2141000311,1200360623,1200244146,1200244149,1200363087,1200337710,1200330126,2141000500,2030100315,2141000635,2141000282,1200070674,1200337712,1200245899,1200080551,1200114006,1200070695,1200071187,2141200814,1200144757,1200144758,1200318027,1200316836,1200335197,2141000524,1200119528,1200116186,1200117065,1200287004,1200486417,1200529863,1200551862,1200553611,1200071548,1200071549,1200336612,2141000007,2141000380,1200061725,1200128251,1200155302,2141200041,2141200707,1200059888,2141000445,2141200127,1200155299,1200175052,1200175227,1200175228,1200180331,2141000235,2141000236,2080400072,2080400092,2141000564,1200097975,1200053968,1200060526,2141000605,2141000563,2141000234,2141200700,1200084658,1200196518,1200317409,1200084195,1200227789,2141000322,1200053971,2141000476,1200338086,1200135492,2141200745,2141000528,2141000470,1200073159,2141000541,2141200040,1200363089,1200219946,1200162317,1200365888,2141200705,2141000561,1200310132,2141200702,2141000173,2141200703,1200316908,1200418098,1200423571,2141200799,2141000368,2141000682,1200344727,1200344728,1200344808,1200345681,1200345978,1200345984,1200346664,1200348996,1200309042,1200363088,1200424488,1200423485,1200402849,2141000351,2141000540,2140900228,2141200699,2141000026,2141200698,1200335269,2141000538,1200338312,1200336495,2141000474,1200073160,1200053633,2141000309,1200332599,1200053965,1200317851,1200059900,2141200128,1200175050,1200319856,1200072413,1200129978,1200175264,1200195804,1200435409,1200436049,1200463776,1200468890,1200479396,1200479397,1200492282,1200509560,1200510774,1200510978,1200512613,1200517004,1200534702,1200539844,1200551944,1200571753,1200571754,1200574230,2140900104,1200226258,2141000505,2141000552,2141000555,2141000688,1200084019,2141000506,2141200091,2141000699,1200109111,2141000640,2141000668,1200127557,1200223495,1200226257,2140900054,1200183397,1200278559,1200365241,2141000639,1200381191,2141000674,2141000697,2141000698,1200227800,2141200827,1200103500,1200342535,1200183483,2141200828,1200191194,2141000700,2140900058,1200183398,2141200829,1200112643,2141200101,1200289863,1200059237,1200064439,2140900046,1200369618,1200372913,1200065005,1200089082,2140900267,1200315058,1200405315,2140900108,2141000551,1200227802,2141200078,2141000669,2140900324,1200153286,1200414652,1200418114,1200095925,1200212366,1200114087,1200064447,1200344425,1200344426,1200089643,1200078446,1200070442,1200344424,1200063745,2141000554,1200064446,1200078310,1200312468,1200079736,1200357457,1200153285,2141000111,2141200754,1200060736,2140900278,2141000145,1200080552,1200080553,1200156301,1200227217,1200282542,1200295501,1200373163,1200428806,1200437353,1200447352,1200447353,1200447354,1200447355,1200453277,1200457469,1200489526,1200504446,1200510991,1200519878,1200519879,1200519880,1200528030,1200528234,1200531583,1200539331,1200539849,1200545686,1200545687,1200549481,1200551945,1200551946,1200551947,1200551948,1200551949,1200552100,1200552560,1200552744,1200553264,1200553973,1200562053,1200563932,1200563933,1200564303,1200564676,1200569285,1200571705,1200125560,1200421500,1200146575,1200174339,1200174340,1200174341,1200327540,1200341072,1200127052,1200127053,1200146674,1200381080,1200381081,1200381082,1200381163,1200381164,1200150076,1200192633,1200231528,1200226612,1200238466,1200238467,1200238468,1200308778,1200226611,1200239738,1200414530,1200201484,1200414536,1200388636,1200390430,1200310024,1200309726,1200281679,1200414535,1200422947,1200364892,1200364893,1200365945,1200158842,1200226100,1200308777,1200309858,1200317704,1200318140,1200427633,1200427634,1200427635,1200427636,1200437593,1200468703,1200497428,1200497429,1200497430,1200498409,1200498410,1200521966,1200536601,1200563931,1200564434,1200567864,1200567865,1200567866,1200567867,1200567868,1200567881,1200569561,2141000659,2141000662,2141000658,2141000661,2141000660,1200324722,1200066868,1200066870,1200077878,2141000198,2141000199,1200071616,1200071617,2140900259,2141000621,1200363104,1200363145,1200363103,1200360624,1200416477,1200416478,1200416479,1200416480,2140900097,2140900296,2141000691,1200117423,1200139951,2141000320,1200425493,1200425494,1200425495,1200425496,1200342724,1200256118,1200066869,1200308208,1200308209,1200071133,1200126736,1200311671,1200311672,1200190072,1200190073,2140900330,1200327159,2141200104,2141200105,1200311670,2140900261,2141000255,1200324723,1200324724,1200126748,1200200236,1200228748,1200306591,1200432459,1200486225,1200500758,1200502469,1200502470,1200511066,1200520018,1200544479,1200544480,1200544481,1200546803,1200554717,1200561541,1200327421,1200125252,1200211014,1200211015,1200268368,1200323113,2140900134,1200199664,1200211013,1200135812,1200138631,1200147149,1200230311,1200266434,2141000683,1200220016,1200093809,1200209347,1200147100,1200243434,1200093872,2141000499,1200322104,1200199665,1200306174,1200306175,1200357750,1200218235,1200093810,1200200222,1200281803,1200354258,1200368324,1200277711,1200216898,1200276839,2141000279,1200200174,1200209348,1200379574,2141000185,1200379577,1200183505,2141000647,1200409855,1200405488,1200405489,1200183506,1200381165,2180201422,1200123437,1200209324,2141000625,1200352782,1200394514,1200392822,1200357745,1200282133,2141000575,1200359659,1200409869,1200412489,2140900274,1200218237,1200236710,1200419809,1200419810,1200420688,1200418113,1200176652,1200423365,1200423366,1200422945,1200421488,1200352653,1200078300,1200365947,1200289577,1200282917,1200278387,1200354259,1200342607,1200342696,2141000230,1200352412,1200096986,1200354257,1200357751,1200125251,1200164676,1200323489,1200138905,2141000705,1200282545,1200312879,1200312880,1200365085,1200365510,1200365511,1200365920,1200322025,1200330439,2141000645,1200330742,1200317529,1200317598,1200087892,1200329625,1200329626,1200125068,1200322062,1200332610,1200063415,1200084681,1200097092,1200113793,1200113794,1200116072,1200228613,1200243811,1200268367,1200281894,1200308531,1200431236,1200434904,1200439187,1200443978,1200448662,1200455474,1200456160,1200456161,1200456162,1200456163,1200456783,1200456785,1200463693,1200481952,1200483190,1200492301,1200492449,1200506587,1200506588,1200512564,1200512565,1200512566,1200525712,1200525713,1200525714,1200539406,1200539407,1200557142,1200557144,1200557715,1200563027,1200563028,1200563039,1200564827,1200567887,1200567888,1200567889,1200602826,1200441163,1200366520,1200351978,1080100040,1080100536,1200315935";
            //   if(wlbh !="" && ysjwlh.indexOf(wlbh)>-1){
            //       sftxysj =true
            //   }

            //   if(matkl=='10410'){
            //       sftxysj =true
            //   }

            //     return sftxysj;
            // }
            istxysj(wlbh, matkl) {
                // 检查物料组
                if (matkl === '10410') {
                    return true;
                }
                // 检查物料编码是否在配置表中
                const cfg = this.bgcx.budgetPriceConfig;
                if (cfg && cfg.codes && wlbh && cfg.codes.has(wlbh)) {
                    return true;
                }
                return false;
            },
            //自定义方法结束
        }
    };
</script>
<style>
    .bgcx {
        height: 100%;
        width: 100%;
        padding: 10px !important;
        margin: auto;
        box-sizing: border-box;
    }
    .bgcx *{
        box-sizing: border-box;
    }
    .bgcx .dataBox{
        height:360px;
    }
    .bgcx .btnsBox{
        text-align: right;
        padding-right:1em;
    }
    .bgcx .mxBtns{
        padding:1em;
    }
    .bgcx .addBtn{
        margin-left: 0px;
        color:#409eff;
        cursor: pointer;
    }
    .bgcx .center{
        text-align: center;
    }
    .bgcx .right{
        text-align: right;
    }
    .bgcx .star{
        color:red;
    }
    .bgcx .el-input__inner[type="number"]{
        padding-right:0px;
    }
    .searchList{
        width: auto !important;
    }
</style>
