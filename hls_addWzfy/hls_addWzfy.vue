<template>
    <div class="wzfy"
         v-loading="wzfy.loading.state"
         :element-loading-text="getElementLoadingText()"
    >
        <div v-if="shouldRenderCustomLoadingText()" class="wzfy-loading-rich-text">
            <div
                v-for="(item, index) in getLoadingDisplayParts()"
                :key="`${index}-${item.text}`"
                class="wzfy-loading-rich-text-line"
                :class="{
                    'wzfy-loading-rich-text-line--strong': item.strong,
                    'wzfy-loading-rich-text-line--accent': item.accent
                }"
            >
                {{ item.text }}
            </div>
        </div>
        <el-row>
            <el-col>
                <el-tabs v-model="wzfy.tab">
                    <el-tab-pane v-for="name in wzfy.tabs" :key="name" :label="wzfy[name].label" :name="name" class="dataBox">
                        <data-edit :name="name"
                                   v-if="isGrid(name)"
                                   :items="wzfy[name].items"
                                   :length="wzfy[name].length"
                                   :span="wzfy[name].span"
                                   :data="wzfy[name].data[0]"
                                   :upload="getUploadParams"
                                   @download="downloadFile"
                                   :list-file="listFile"
                        >
                            <el-autocomplete slot="base_shdz_f7"
                                             slot-scope="scope"
                                             v-model="scope.data.shdz"
                                             :size="wzfy.size.input"
                                             
                                             :placeholder="scope.item.placeholder"
                                             @select="((item)=>searchSelect(item,0,'base',scope.item))"
                                             popper-class="searchList"
                                             @blur="dataBlur(scope.data,'base',scope.item);"
                                             style="width:100%;"
                            >
                                <i slot="suffix"
                                   class="el-icon-search"
                                   style="margin-top:10px;cursor:pointer;"
                                   @click="showSearch(0,'base',scope.item);"
                                ></i>
                                <template slot-scope="{item}">
                                    <div>{{item.option.text}}</div>
                                </template>
                            </el-autocomplete>
                            <el-autocomplete slot="base_jhyname_f5"
                                             slot-scope="scope"
                                             v-model="scope.data.jhyname"
                                             :size="wzfy.size.input"
                                             :fetch-suggestions="((q,c)=>querySearch(q,c,'base',scope.item))"
                                             :placeholder="scope.item.placeholder"
                                             @select="((item)=>searchSelect(item,0,'base',scope.item))"
                                             popper-class="searchList"
                                             @blur="dataBlur(scope.data,'base',scope.item);"
                                             style="width:100%;"
                            >
                                <i slot="suffix"
                                   class="el-icon-search"
                                   style="margin-top:10px;cursor:pointer;"
                                   @click="showSearch(0,'base',scope.item);"
                                ></i>
                                <template slot-scope="{item}">
                                    <div>{{item.option.text}}</div>
                                </template>
                            </el-autocomplete>
                        </data-edit>
                        <el-row v-if="isList(name)">
                            <el-col>
                                <el-table
                                        :data="wzfy[name].data"
                                        :size="wzfy.size.table"
                                        height="50vh"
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
                                                   @click="addRow(name);"
                                                   title="增加一行"
                                                ></i>
                                            </div>
                                        </template>
                                        <template slot-scope="scope">
                                            <div class="center">
                                                <el-link
                                                        :underline="false"
                                                        type="primary"
                                                        @click="removeRow(scope.$index,name);"
                                                >删除</el-link>
                                            </div>
                                        </template>
                                    </el-table-column>
                                    <el-table-column
                                            v-for="index in wzfy[name].length"
                                            :key="index"
                                            :width="wzfy[name].items[`f${index}`].width"
                                    >
                                        <template slot="header">
                                            <div class="center">
                                                <span v-if="wzfy[name].items[`f${index}`].required" class="star">*</span>
                                                {{wzfy[name].items[`f${index}`].label}}
                                            </div>
                                        </template>
                                        <template slot-scope="scope">
                                            <el-select v-if="isSelect(wzfy[name].items[`f${index}`],scope.row)"
                                                       v-model="scope.row[wzfy[name].items[`f${index}`].field]"
                                                       :placeholder="wzfy[name].items[`f${index}`].placeholder"  :size="wzfy.size.input"
                                            >
                                                <el-option v-for="(item,sopt) in formatOptions(name,index)"
                                                           :key="sopt"
                                                           :label="item.label"
                                                           :value="item.value"
                                                ></el-option>
                                            </el-select>
                                            <el-autocomplete v-else-if="isSearch(wzfy[name].items[`f${index}`],scope.row)"
                                                             v-model="scope.row[wzfy[name].items[`f${index}`].field]"
                                                             :size="wzfy.size.input"
                                                             :fetch-suggestions="((q,c)=>querySearch(q,c,name,wzfy[name].items[`f${index}`]))"
                                                             @select="((item)=>searchSelect(item,scope.$index,name,wzfy[name].items[`f${index}`]))"
                                                             popper-class="searchList"
                                                             
                                            >
                                                <i slot="suffix"
                                                   class="el-icon-search"
                                                   style="margin-top:10px;cursor:pointer;"
                                                   @click="showSearch(scope.$index,name,wzfy[name].items[`f${index}`]);"
                                                ></i>
                                                <template slot-scope="{ item }">
                                                    <div>{{item.option.text}}</div>
                                                </template>
                                            </el-autocomplete>
                                            <el-input v-else
                                                      v-model="scope.row[wzfy[name].items[`f${index}`].field]"
                                                      :size="wzfy.size.input"
                                                      :disabled="isDisabled(wzfy[name].items[`f${index}`],scope.row)"
                                                      :readonly="isDisabled(wzfy[name].items[`f${index}`],scope.row)"
                                                      :type="inputType(wzfy[name].items[`f${index}`],scope.row)"
                                                      :clearable="wzfy[name].items[`f${index}`].type!='number'"
                                                      @input="dataInput(scope.row,name,wzfy[name].items[`f${index}`]);"
                                                      :placeholder="wzfy[name].items[`f${index}`].placeholder"
                                            ></el-input>
                                        </template>
                                    </el-table-column>
                                </el-table>
                            </el-col>
                        </el-row>
                    </el-tab-pane>
                </el-tabs>
            </el-col>
            <el-col class="btnsBox">
                <el-button
                        :size="wzfy.size.button"
                        style="margin: 1em;"
                        @click="showSearchBtn"
                        icon="el-icon-document-add"
                >增加发运物料</el-button>
                <el-button
                        :size="wzfy.size.button"
                        style="margin: 1em;"
                        @click="doCancel"
                >取消</el-button>
                <el-button
                        type="primary"
                        :size="wzfy.size.button"
                        style="margin: 1em;"
                        @click="doSave"
                        :disabled="isButtonDisabled"
                >保存</el-button>
            </el-col>
        </el-row>
        <select-dialog :show="wzfy.select.show"
                       :title="wzfy.select.title"
                       :search="loadSelect"
                       :header="wzfy.select.header"
                       :single="wzfy.select.single"
                       @confirm="setSelect"
                       @close="closeSelect"
        >
        </select-dialog>
        <slot :data="wzfy"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import dataEdit from "../../utils/common/dataEdit.vue";
    import selectDialog from "../../utils/common/selectDialog1.vue";

    export default {
        name: "wzfy",
        components: {
            dataEdit,
            selectDialog,
        },
        props: {
            elePropObj: {
                type: Object,
                default: () => ({
                    username: "lijun1@cloudcc.com",
                    password: "cloudcc2022",
                    dialogTitle:"新建发运管理",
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
                console:{
                    log(){},
                    warn(){},
                    error(){},
                },
                test:{
                    show:false,
                    logs:[],
                },
                isButtonDisabled :false,
                wzfy: {
                    loading:{
                        state:true,
                        text:"",
                        icon:"",
                    },
                    size: {
                        input: "small",
                        table: "small",
                        button: "small"
                    },
                    detailId: "a0120239A3F7CBB1zPci",
                    userId: "0052023A7ADB1AEZkBN3",
					fylxOld: "",
                    xmxx:{},
                    vbukr:"",
                    select:{
                        show:false,
                        header:[],
                        type:"",
                        single:false,
                    },
                    tabs:["base","fywl",],
                    tab:"base",
                    base:{
                        label:"基本信息",
                        layout:"grid",
                        length:14,
                        span:8,
                        index:0,
                        copy:{
                            shdz:{
                                fields:["id@fydzs","name@shdz","shr","lxdh@shrlxdh","lxyx@shrlxyx"]
                            },
                            jhyname:{
                                fields:["id@jhy","name@jhyname"]
                            },
                        },
                        select:{
                            shdz:{
                                single:true,
                                title:"选择收货地址",
                                error:"请至少选择一条收货地址！",
                                condition:" and is_deleted=0 and spzt='审批完成' and isyx=1",
                                header:[
                                    {
                                        label:"收货地址",
                                        field:"name",
                                    },
                                    {
                                        label:"收货人",
                                        field:"shr",
                                    },
                                    {
                                        label:"联系电话",
                                        field:"lxdh",
                                    },
                                    {
                                        label:"联系邮箱",
                                        field:"lxyx",
                                    },
                                ],
                            },
                            jhyname:{
                                single:true,
                                title:"选择计划员",
                                error:"请至少选择一个计划员！",
                                condition:" and is_deleted=0 ",
                                header:[
                                    {
                                        label:"姓名",
                                        field:"name",
                                    },
                                    {
                                        label:"工号",
                                        field:"employeenum",
                                    },
                                    
                                ],
                            }
                        },
                        empty:{
                            fybh:"",
                            fylx:"",
                            fywtr:"",
                            fywtrxm:"",
                            lxdh:"",
                            lxyx:"",
                            fyjhrq:"",
                            fydzs:"",
                            shdz:"",
                            shrlxyx:"",
                            shr:"",
                            shrlxdh:"",
                            dcfy:"否",
                            sfzcfy:"否",
                            fj:"",
                            bz:"",
                            jhy:"",
                            jhyname:"",
                        },
                        data:[
                            {
                                fybh:"",
                                fylx:"",
                                fywtr:"",
                                fywtrxm:"",
                                lxdh:"",
                                lxyx:"",
                                fyjhrq:"",
                                fydzs:"",
                                shdz:"",
                                shrlxyx:"",
                                shr:"",
                                shrlxdh:"",
                                dcfy:"否",
                                sfzcfy:"否",
                                fj:"",
                                bz:"",
                                jhy:"",
                                jhyname:"",
                                
                            }
                        ],
                        items: {
                            f1:{
                                label:"发运编号",
                                field:"fybh",
                                type:"text",
                                show: false,
                                readonly: true,
                                required: false,
                                placeholder: "系统自动生成",
                            },
                            f2:{
                                label:"发运类型",
                                field:"fylx",
                                type:"select",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择发运类型",
                                options:["项目发运-公司发运"],
                            },
                            f3:{
                                label:"发运委托人",
                                field:"fywtrxm",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: true,
                            },
                            f4:{
                                label:"委托人联系电话",
                                field:"lxdh",
                                type:"text",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入委托人联系电话",
                            },
                            f15:{
                                label:"委托人联系邮箱",
                                field:"lxyx",
                                type:"text",
                                show: false,
                                readonly: false,
                                required: true,
                                placeholder: "请输入委托人联系邮箱",
                            },
                            f6:{
                                label:"发运计划日期",
                                field:"fyjhrq",
                                type:"date",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入发运计划日期",
                                dateoptions:{
                                    disabledDate(time) {
                                        let now=new Date();
                                        let t1=[now.getFullYear(),now.getMonth()+1,now.getDate()];
                                        let today=new Date(t1.join("-"));
                                        return time.getTime() < today.getTime();
                                    }
                                },
                            },
                            f7:{
                                label:"收货地址",
                                field:"shdz",
                                type:"custom",
                                show: true,
                                readonly: true,
                                required: true,
                                placeholder: "请选择收货地址",
                            },
                            f5:{
                                label:"计划员",
                                field:"jhyname",
                                type:"custom",
                                show: true,
                                readonly: true,
                                required: true,
                                placeholder: "请选择计划员",
                            },
                            f10:{
                                label:"收货人联系邮箱",
                                field:"shrlxyx",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f8:{
                                label:"收货人",
                                field:"shr",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                                validate(val,obj){
                                    if(val){
                                        return "";
                                    }
                                    if(obj.shdz){
                                        return `请完善收货地址【${obj.shdz}】的收货人`;
                                    }
                                    return "请选择收货地址";
                                },
                            },
                            f9:{
                                label:"收货人联系电话",
                                field:"shrlxdh",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                                validate(val,obj){
                                    if(val){
                                        return "";
                                    }
                                    if(obj.shdz){
                                        return `请完善收货地址【${obj.shdz}】的收货人联系电话`;
                                    }
                                    return "请选择收货地址";
                                },
                            },
                            f11:{
                                label:"单次发运",
                                field:"dcfy",
                                type:"radio",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择单次发运",
                                options:["是","否",],
                            },
                            f12:{
                                label:"是否专车发运",
                                field:"sfzcfy",
                                type:"radio",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择是否专车发运",
                                options:["是","否",],
                            },
                            f13:{
                                label:"附件",
                                field:"fj",
                                type:"file",
                                show: false,
                                readonly: false,
                                required: true,
                                placeholder: "请上传附件",
                                button:"选择附件",
                            },
                            f14:{
                                label:"备注",
                                field:"bz",
                                type:"textarea",
                                show: true,
                                readonly: false,
                                required: false,
                                placeholder: "请输入备注",
                            },
                        },
                    },
                    other:{
                        label:"其他信息",
                        layout:"grid",
                        length:6,
                        span:8,
                        data:[
                            {
                                wtsj:"",
                                cys:"",
                                zyd:"",
                                wldh:"",
                                dhsj:"",
                                kxsj:"",
                            }
                        ],
                        items: {
                            f1:{
                                label:"委托时间",
                                field:"wtsj",
                                type:"date",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择委托时间",
                            },
                            f2:{
                                label:"承运商",
                                field:"cys",
                                type:"text",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入承运商",
                            },
                            f3:{
                                label:"装运点",
                                field:"zyd",
                                type:"text",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入装运点",
                            },
                            f4:{
                                label:"物流单号",
                                field:"wldh",
                                type:"text",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入物流单号",
                            },
                            f5:{
                                label:"到货时间",
                                field:"dhsj",
                                type:"date",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择到货时间",
                            },
                            f6:{
                                label:"开箱时间",
                                field:"kxsj",
                                type:"datetime",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请选择开箱时间",
                                valueformat:"yyyy-MM-dd HH:mm:ss",
                            },
                        },
                    },
                    system:{
                        label:"系统信息",
                        layout:"grid",
                        length:2,
                        span:8,
                        data:[
                            {
                                xm:"",
                                xmbh:"",
                                xmmc:"",
                                yjfyshr:"",
                            }
                        ],
                        items: {
                            f1:{
                                label:"项目",
                                field:"xmbh",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f2:{
                                label:"项目名称",
                                field:"xmmc",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                        },
                    },
                    fywl:{
                        label:"发运物料",
                        layout:"list",
                        empty:{
                            wlmc:"",
                            wlbm:"",
                            sjbm:"",
                            sqfysl:"",
                            wzsx:"",
                            dw:"",
                            kcdd:"",
                            sl:"",
                            yfhsl:"",
                            sysl:"",
                            pzgl:"",
                            fygl:"",
                            fyglzx:"",
                        },
                        data:[
                            {
                                wlmc:"",
                                wlbm:"",
                                sjbm:"",
                                sqfysl:"",
                                wzsx:"",
                                dw:"",
                                kcdd:"",
                                sl:"",
                                yfhsl:"",
                                sysl:"",
                                pzgl:"",
                                fygl:"",
                                fyglzx:"",
                            }
                        ],
                        dels:[],
                        length:8,
                        index:0,
                        copy:{
                            wlmc:{
                                fields:["id@pzgl","name@wlmc","wlbh@wlbm","sjbm@sjbm","wlsx@wzsx","dw","kfysl@sl","kfysl@sqfysl","fhsl@yfhsl"]
                            },
                        },
                        select:{
                            wlmc:{
                                single:false,
                                condition:" and (spzt<>'审批中' or spzt is null) and is_deleted=0 " +
                                    "and (wlsx  = '非标整机' or (wlsx = '项目物料' and  pc<>'暂不采购' and  (RSPOS is not null and RSPOS != ''))) " +
                                    "and (zjbm is null or zjbm='') and sl>ifnull(fhsl+0,0) and (wlzt is null or wlzt != '已发货')  and sl>ifnull(fhsl+0,0) and wlbh not like '900000000%' and (wlsjlx is null or wlsjlx != '打包物料') ",
                                orderBy:" order by wlsx,pc,wlbh ",
                                kcqk:"",
                                title:"选择发运物料",
                                error:"请至少选择一条发运物料！",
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
                                        label:"技术型号",
                                        field:"sjbm",
                                    },
                                    {
                                        label:"物料属性",
                                        field:"wlsx",
                                    },
                                    {
                                        label:"数量",
                                        field:"kfysl",
                                    },
                                    {
                                        label:"单位",
                                        field:"dw",
                                    },
                                    {
                                        label:"批次",
                                        field:"pc",
                                    },
                                    {
                                        label:"发货信息",
                                        field:"fhxx",
                                    },

                                ],
                            }
                        },
                        items:{
                            f1:{
                                label:"物料名称",
                                field:"wlmc",
                                type:"search",
                                show: true,
                                readonly: true,
                                required: true,
                                placeholder: "请选择发运物料",
                            },
                            f2:{
                                label:"物料编码",
                                field:"wlbm",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f8:{
                                label:"技术型号",
                                field:"sjbm",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f4:{
                                label:"申请发运数量",
                                field:"sqfysl",
                                type:"number",
                                show: true,
                                readonly: false,
                                required: true,
                                placeholder: "请输入申请发运数量",
                            },
                            f6:{
                                label:"物资属性",
                                field:"wzsx",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f5:{
                                label:"单位",
                                field:"dw",
                                type:"text",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f3:{
                                label:"数量",
                                field:"sl",
                                type:"number",
                                show: true,
                                readonly: true,
                                required: false,
                            },
                            f7:{
                                label:"发运物资类型",
                                field:"sfzj",
                                type:"select",
                                show: true,
                                readonly: false,
                                required: false,
                                options:["装机","IDTU机箱","其他"],
                            },
                        },
                    },
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "addwzfy-component",
                    // 按钮
                    compName: "新建发运管理",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "新建发运管理",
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
                    dialogTitle:"新建发运管理",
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
                    dialogTitle: {
                        lable: "弹窗标题",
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
            },
            "wzfy.base.data": {
                handler(wzfy) {
                    let data=wzfy[0];
                    let fylx=data.fylx;
                    let fylxOld=data.fylxOld;
                    this.console.log("watch:wzfy.base.data",fylx);
                    if(fylx=="客户自提"){
                        this.wzfy.base.items.f11.show=false;
                        this.wzfy.base.items.f12.show=false;
                        this.wzfy.base.items.f13.show=true;
                        this.wzfy.fywl.select.wlmc.kcqk="";
                        
                        if(fylxOld != undefined && fylxOld != "" &&  fylxOld == "直发现场"  && fylxOld != fylx )
                        {
                            data.fylxOld="客户自提";
                            this.wzfy.fywl.data=[];
                        }
                    }else if(fylx=="直发现场"){
                        this.wzfy.base.items.f11.show=false;
                        this.wzfy.base.items.f12.show=false;
                        this.wzfy.base.items.f13.show=true;
                        this.wzfy.base.items.f13.required=false;
                        // this.wzfy.fywl.select.wlmc.kcqk=" and kcqk='9999'";
                        this.wzfy.fywl.select.wlmc.kcqk="";
                        if(fylxOld != undefined && fylxOld != "" && fylxOld != "直发现场"  && fylxOld != fylx )
                        {
                            data.fylxOld="直发现场";
                            this.wzfy.fywl.data=[];
                        }
                    }else if(fylx=="项目发运-公司发运"){
                        this.wzfy.base.items.f11.show=true;
                        this.wzfy.base.items.f12.show=true;
                        this.wzfy.base.items.f13.show=false;
                        if(data.sfzcfy=="是"){
                            this.wzfy.base.items.f13.show=true;
                        }
                        //this.wzfy.fywl.select.wlmc.kcqk=" and (kcqk!='9999' or kcqk is null)";
                        this.wzfy.fywl.select.wlmc.kcqk="";

                        if(fylxOld != undefined && fylxOld != "" &&  fylxOld == "直发现场" && fylxOld != fylx )
                        {
                            data.fylxOld="项目发运-公司发运";
                            this.wzfy.fywl.data=[];
                        }
                    }else{
                        //this.wzfy.fywl.select.wlmc.kcqk=" and (kcqk!='9999' or kcqk is null)";
                        this.wzfy.fywl.select.wlmc.kcqk="";
                    }
                    if(fylxOld == undefined && fylx!="")
                    {
                        data.fylxOld=fylx; 
                    }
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
            formatDateString(value) {
                if (!value) {
                    return "";
                }
                if (typeof value === "string") {
                    return value.length >= 10 ? value.slice(0, 10) : value;
                }
                if (value.getFullYear) {
                    let year = value.getFullYear();
                    let month = `${value.getMonth() + 1}`.padStart(2, "0");
                    let day = `${value.getDate()}`.padStart(2, "0");
                    return `${year}-${month}-${day}`;
                }
                return "";
            },
            getLoadingDisplayParts() {
                let text = this.wzfy.loading.text || "";
                if (!text) {
                    return [];
                }
                let strongLine = "当前项目未标记未签约特批发货标识，请反馈给项目助理确认";
                let parts = [];
                if (text.includes(strongLine)) {
                    let prefix = text.replace(strongLine, "").replace(/；$/, "");
                    if (prefix) {
                        parts.push({
                            text: prefix,
                            strong: false,
                            accent: true,
                        });
                    }
                    parts.push({
                        text: strongLine,
                        strong: true,
                        accent: true,
                    });
                    return parts;
                }
                return [{
                    text,
                    strong: false,
                    accent: true,
                }];
            },
            shouldRenderCustomLoadingText() {
                return this.getLoadingDisplayParts().length > 0;
            },
            getElementLoadingText() {
                if (this.shouldRenderCustomLoadingText()) {
                    return "";
                }
                return this.wzfy.loading.text;
            },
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
                let fcs=this.changeFcs();
                fcs.init({username: this.elePropObj.username, password: this.elePropObj.password});
                let detailId = fus.getDetailId();
                if (detailId) {
                    this.wzfy.detailId = detailId;
                }
                let userId = fus.getUserId();
                if (userId) {
                    this.wzfy.userId = userId;
                }
                this.testLog();
                this.loadBaseData();
                window.fengerVue=this;
            },
            mountedInit() {
                this.console.log("今天是", fus.dateFormat('yyyy年MM月dd日 HH时mm分ss秒', new Date()));
                //fus.hideClose(this.elePropObj.dialogTitle);
            },
            changeFcs(){
                return {
                    init(option){
                        fco.init().username(option.username).password(option.password).init();
                    },
                    cqlQuery(table,sql){
                        return fco.open().select().from(table).sql(sql);
                    },
                    cquery(table,where){
                        return fco.open().select().from(table).where(where).list();
                    },
                    update(table,list){
                        for(let item of list){
                            item.CCObjectAPI=table;
                        }
                        let result=fco.open().update(table).set().list(list).execute();
                        return {result,returnInfo:fco.message};
                    },
                    insert(table,list){
                        for(let item of list){
                            item.CCObjectAPI=table;
                        }
                        let result=fco.open().insert(table).values(list).execute();
                        return {result,returnInfo:fco.message};
                    },
                    getOpenParams(){
                        return fco.getOpenParams();
                    },
                    downloadFile(id){
                        fco.downloadFile(id);
                    },
                    cqueryOne(table,where){
                        return fco.open().select().from(table).where(where).one();
                    },
                    cqueryCount(table,where){
                        return fco.open().select().from(table).where(where).count();
                    },
                    beginTest(){
                        fco.beginTest();
                    },
                    endTest(){
                        fco.endTest();
                    }
                };
            },
            initValidate(){
                let fmt=val=>{
                    if(val==null||val==undefined){
                        return "";
                    }
                    return val+"";
                };
                return {
                    tpfh(xmxx){
                        let data=fco.open().select().from("xmzy").where(`xm='${xmxx.id}' and (lcb='项目出厂' or lcb='服务完成' or  lcb='服务阶段4' ) and is_deleted ='0' `).one();
                        if(!data){
                            return "项目没有里程碑为项目出厂的作业";
                        }
                        let zxmbh = xmxx.zxmbh;
                        let zxmbhtpbs =  "";
                        if(zxmbh){
                            let dataDdxx = fco.open().select().from("ddrkxx").sql(`select dd.id,xm.name,wzsyjtpfh from xmxx xm left join ddrkxx dd on  xm.name = dd.wbsbh and dd.is_deleted ='0' where xm.is_deleted ='0' and xm.id = '${zxmbh}'`);
                            if(dataDdxx && dataDdxx.length>0){
                                
                                let ddid=fmt(dataDdxx[0].id);
                                let wzsyjtpfh=fmt(dataDdxx[0].wzsyjtpfh);
                                if(ddid == undefined  || ddid == null || ddid =='')
                                {
                                    
                                    if(wzsyjtpfh == undefined    || wzsyjtpfh == null  || wzsyjtpfh ==''){
                                        // return "未正式移交项目，请先申请特批，如不清楚是否正式移交反馈销售经理确认；如已完成未移交发货特批申请，找项目助理维护 未签约特批发货标识；";
                                        zxmbhtpbs = "";
                                    }else{
                                        zxmbhtpbs = "1";
                                        let htbh = xmxx.name.substring(0,xmxx.name.indexOf("/")) ;
                                        //已达特批的标识，需要确认是否存在订单
                                        let hthDdxx = fco.open().select().from("ddrkxx").sql(`select dd.sdf from ddrkxx dd where dd.is_deleted ='0' and dd.hth = '${htbh}' and dd.sdf != '' and dd.sdf is not null`);
                                        if(hthDdxx && hthDdxx.length>0 ){
                                            let KUNNR = fmt(hthDdxx[0].sdf);
                                            if(KUNNR == undefined    || KUNNR == null  || KUNNR =='')
                                            {
                                                return "项目销售订单异常，请联系系统管理员处理后，再提交发运计划；";

                                            }
                                        }else{
                                            return "项目销售订单异常，请联系系统管理员处理后，再提交发运计划；";
                                        }

                                    }
                                    
                                    
                                }

                                
                                
                                
                            }
                        }
                        // else{
                            let dataDdxx = fco.open().select().from("ddrkxx").sql(`select dd.id,xm.name,wzsyjtpfh from xmxx xm left join ddrkxx dd on  xm.name = dd.wbsbh and dd.is_deleted ='0' where xm.is_deleted ='0' and xm.id = '${xmxx.id}'`);
                            if(dataDdxx && dataDdxx.length>0){
                                
                                let ddid=fmt(dataDdxx[0].id);
                                let wzsyjtpfh=fmt(dataDdxx[0].wzsyjtpfh);
                                if(ddid == undefined  || ddid == null || ddid =='')
                                {
                                    if((wzsyjtpfh == undefined    || wzsyjtpfh == null  || wzsyjtpfh =='') && zxmbhtpbs !="1"){
                                        return "未正式移交项目，请先申请特批，特批后找项目助理维护 未签约特批发货标识；当前项目未标记未签约特批发货标识，请反馈给项目助理确认";
                                    }else{
                                        let htbh = xmxx.name.substring(0,xmxx.name.indexOf("/")) ;
                                        //已达特批的标识，需要确认是否存在订单
                                        let hthDdxx = fco.open().select().from("ddrkxx").sql(`select dd.sdf from ddrkxx dd where dd.is_deleted ='0' and dd.hth = '${htbh}' and dd.sdf != '' and dd.sdf is not null`);
                                        if(hthDdxx && hthDdxx.length>0 ){
                                            let KUNNR = fmt(hthDdxx[0].sdf);
                                            if(KUNNR == undefined    || KUNNR == null  || KUNNR =='')
                                            {
                                                return "项目销售订单异常，请联系系统管理员处理后，再提交发运计划；";

                                            }
                                        }else{
                                            return "项目销售订单异常，请联系系统管理员处理后，再提交发运计划；";
                                        }

                                    }
                                    
                                    
                                }
                                
                            }
                        // }

                        
                        if(data.htydhk){
                            let htydhk=fmt(data.htydhk);
                            let val=htydhk.replace("%","");
                            if(val==0){
                                return "";
                            }
                        }
                        if(data.lcbyhk){
                            let lcbyhk=fmt(data.lcbyhk);
                            let val=lcbyhk.replace("%","");
                            if(val>=100){
                                return "";
                            }
                        }
                        if(xmxx.tpfhbs!="1"){
                            let msg="发货款不具备发货条件";
                            fus.errorReason(msg)
                                .right(`xmzy.htydhk=0 or xmzy.lcbyhk=100 or xmxx.tpfhbs=1`)
                                .error(`xmzy.htydhk=${data.htydhk} or xmzy.lcbyhk=${data.lcbyhk} or xmxx.tpfhbs=${xmxx.tpfhbs}`);
                            return msg;
                        }
                        return "";
                    },
                    tpfhzxm(xmxx,tpfhbs){
                        let data=fco.open().select().from("xmzy").where(`xm='${xmxx}' and (lcb='项目出厂' or lcb='服务完成')`).one();
                        if(data){
                            
                    
                            if(data.htydhk){
                                let htydhk=fmt(data.htydhk);
                                let val=htydhk.replace("%","");
                                if(val==0){
                                    return "";
                                }
                            }
                            if(data.lcbyhk){
                                let lcbyhk=fmt(data.lcbyhk);
                                let val=lcbyhk.replace("%","");
                                if(val>=100){
                                    return "";
                                }
                            }
                            let zhuxmxx=fco.open().select().from("xmxx").where(`id='${xmxx}' `).one();

                            if(zhuxmxx.tpfhbs!="1" && tpfhbs!="1"){                                                     
                                let msg="主项目发货款不具备发货条件";
                                fus.errorReason(msg)
                                    .right(`xmzy.htydhk=0 or xmzy.lcbyhk=100 or xmxx.tpfhbs=1`)
                                    .error(`xmzy.htydhk=${data.htydhk} or xmzy.lcbyhk=${data.lcbyhk} or xmxx.tpfhbs=${xmxx.tpfhbs}`);
                                return msg;
                            }
                        }
                        return "";
                    },
                };
            },
            loadBaseData(){
                console.log("当前组件：hls_addWzfy.vue");
                let fcs=this.changeFcs();
                let xmid=this.wzfy.detailId;
                let xmxx=fcs.cqueryOne("xmxx",`id='${xmid}'`);
                this.console.log("loadBaseData.xmxx",xmid,xmxx);
                let err=this.initValidate().tpfh(xmxx);
                if(err!=""){
                    this.wzfy.loading.text=err;
                    return ;
                }

                
                

                this.wzfy.xmxx=xmxx;
                let system=this.wzfy.system.data[0];
                system.xm=xmid;
                system.xmbh=xmxx.name;
                system.xmmc=xmxx.post1;
                system.yjfyshr=xmxx.xmjlfyshr;
                let userId=this.wzfy.userId;
                this.wzfy.vbukr=xmxx.vbukr;
                let user=fcs.cqueryOne("ccuser",`id='${userId}'`);
                this.console.log("loadBaseData.user",userId,user);
                let base=this.wzfy.base.data[0];
                base.fywtr=userId;
                
                base.fywtrxm=user.name;
                if(user.name && user.name =='开发者'){
                    this.wzfy.loading.text="用户获取错误，请重新打开页面";
                    return ;
                }
                base.lxdh=user.phone||user.mobile;
                base.lxyx=user.email;
                base.fyjhrq="";
                if(xmxx.xmccrq){
                    base.fyjhrq=this.formatDateString(xmxx.xmccrq);
                }
                let tabs=this.wzfy.tabs;
                for(let name of tabs){
                    let items=this.wzfy[name].items;
                    for(let f in items){
                        let item=items[f];
                        if(item.type=="select"){
                            let options=fcs.cquery("dataOption",`dtype='${item.label}' order by dorder`,1);
                            if(options.length>0){
                                item.options=[];
                                for(let opt of options){
                                    item.options.push({label:opt.dlabel,value:opt.dvalue});
                                }
                            }
                        }
                    }
                }
                //默认发运地址为审批完成且最新的
                let shdzTj=`xmxx='${xmid}' ${this.wzfy.base.select.shdz.condition} and name is not null and name !='' order by createdate desc`;
                
                let shdz=fcs.cqueryOne("fydzcx",shdzTj,1);
                if(shdz){
                    fus.copyObject(shdz,base,this.wzfy.base.copy.shdz);
                }

                let xmvbukr = xmxx.vbukr;
                let xmzxbmh = xmxx.zxbmh;

                if(xmvbukr == '1200')
                {
                    let jhy = fcs.cqlQuery("ccuser",`select cc.* from ccuser cc left join qdcbzx qd on qd.hxjhy1 = cc.id where qd.is_deleted ='0' limit 1`);
                
                    if(jhy&&jhy[0]){

                        fus.copyObject(jhy[0],base,this.wzfy.base.copy.jhyname);
                    }
                }else if(xmvbukr == '1120'){
                    let jhy = fcs.cqlQuery("ccuser",`select cc.* from ccuser cc where cc.is_deleted ='0' and cc.id='00520222A0B9A7EPgZu9'`);
                
                    if(jhy&&jhy[0]){

                        fus.copyObject(jhy[0],base,this.wzfy.base.copy.jhyname);
                    }

                }else{

                    // if(xmzps001 && xmzps001 =='杭州'){

                    //     let jhy = fcs.cqlQuery("ccuser",`select cc.* from ccuser cc left join qdcbzx qd on qd.jhy = cc.id where qd.is_deleted ='0' and (htxfbmms = '`+ xmzxbmh + `' or zdxmbmbm ='` + xmzxbmh + `'  or hhcbzxbm  ='`+ xmzxbmh + `' ) limit 1`);
                
                    //     if(jhy&&jhy[0]){

                    //         fus.copyObject(jhy[0],base,this.wzfy.base.copy.jhyname);
                    //     }

                    // }else if(xmzps001 && xmzps001 =='西安'){

                    //     let jhy = fcs.cqlQuery("ccuser",`select cc.* from ccuser cc where  id in (select  distinct  xactjhy from qdcbzx where is_deleted ='0' ) or id in (select  distinct  xactjhy2 from qdcbzx where is_deleted ='0' ) limit 1`);
                
                    //     if(jhy&&jhy[0]){

                    //         fus.copyObject(jhy[0],base,this.wzfy.base.copy.jhyname);
                    //     }

                    // }

                    let xmwerks = xmxx.werks;
                    if(xmwerks && xmwerks =='1100'){

                        let jhy = fcs.cqlQuery("ccuser",`select cc.* from ccuser cc left join qdcbzx qd on qd.jhy = cc.id where qd.is_deleted ='0' and (htxfbmms = '`+ xmzxbmh + `' or zdxmbmbm ='` + xmzxbmh + `'  or hhcbzxbm  ='`+ xmzxbmh + `' ) limit 1`);
                
                        if(jhy&&jhy[0]){

                            fus.copyObject(jhy[0],base,this.wzfy.base.copy.jhyname);
                        }

                    }else if(xmwerks && xmwerks =='1110'){

                        let jhy = fcs.cqlQuery("ccuser",`select cc.* from ccuser cc where  id in (select  distinct  xactjhy from qdcbzx where is_deleted ='0' ) or id in (select  distinct  xactjhy2 from qdcbzx where is_deleted ='0' ) limit 1`);
                
                        if(jhy&&jhy[0]){

                            fus.copyObject(jhy[0],base,this.wzfy.base.copy.jhyname);
                        }

                    }
                    


                }

                this.wzfy.loading.state=false;
            },
            getUploadParams(){
                let fcs=this.changeFcs();
                return fcs.getOpenParams();
            },
            listFile(){
                let fcs=this.changeFcs();
                return fcs.cqlQuery("File",`select id,name,type,createdate from File where
                ownerid='${this.wzfy.userId}' order by createdate desc`,1);
            },
            downloadFile(fileId){
                let fcs=this.changeFcs();
                fcs.downloadFile(fileId);
            },
            isGrid(name){
                return this.wzfy[name].layout=='grid';
            },
            isList(name){
                return this.wzfy[name].layout=='list';
            },
            isSelect(header){
                let type=header.type;
                if(type){
                    return type=="select";
                }
                return false;
            },
            formatOptions(name,index){
                let item=this.wzfy[name].items['f'+index];
                let options=[];
                if(item.options){
                    for(let option of item.options){
                        if(typeof(option)!="object"){
                            options.push({label:option,value:option});
                        }else{
                            options.push(option);
                        }
                    }
                }
                return options;
            },
            isSearch(header){
                let type=header.type;
                if(type){
                    return type=="search";
                }
                return false;
            },
            querySearch(keyword,load,name,header){
                let fcs=this.changeFcs();
                let xmid=this.wzfy.detailId;
                let vbukr=this.wzfy.vbukr;
                let arr=[];
                let otherWhere="";
                let type=name+"_"+header.field;
                keyword=keyword||"";
                this.console.log("querySearch",type,keyword);
                let wlmc=this.wzfy.fywl.select.wlmc;
                let common={
                    fywl_wlmc:wlmc.condition+wlmc.kcqk,
                    base_shdz:this.wzfy.base.select.shdz.condition,
                };
                let yxzdata = this.wzfy.fywl.data;
                let search={
                    fywl_wlmc(){
                        if(keyword){
                            otherWhere+=` and (name like '%${keyword}%' or wlbh like '%${keyword}%') and (wlzt is null or wlzt != '已发货') and (wlsjlx is null or wlsjlx != '打包物料') and wlbh not like '900000000%' and (sfhtxfzj is null or sfhtxfzj != '是') and (zjbm is null or zjbm='') and sl>ifnull(fhsl+0,0)`;
                        }
                        // let condition=`xmxx='${xmid}' ${common[type]}`;
                        
                        let pzglIdStr="";
                        for(let yxzObj of yxzdata)
                        {
                            let pzglId = yxzObj.pzgl;
                            if(pzglId != undefined && pzglId !='' && pzglId != null)
                            {
                                pzglIdStr = pzglIdStr + ",'"+ pzglId + "'";
                                

                            }

                        }

                        if(pzglIdStr != undefined && pzglIdStr !='' && pzglIdStr != null)
                        {
                            otherWhere = otherWhere + " and id not in (" + pzglIdStr.substring(1) + ")";

                        }

                        // arr=fcs.cqlQuery("pzgl",`select *,sl-ifnull(fhsl+0,0) kfysl from pzgl where ${condition} ${otherWhere} limit 20`,1);
                        // for(let obj of arr){
                        //     obj.value=obj.name;
                        //     let wlbh=obj.wlbh?obj.wlbh+'-':'';
                        //     let sjbm=obj.sjbm?'-实际编码'+obj.sjbm:'';
                        //     let sl=obj.sl?'-数量'+obj.sl:'';
                        //     obj.option={text:`${wlbh}${obj.name}${sjbm}${sl}`};
                        // }
                    },
                    base_shdz(){
                        if(keyword){
                            otherWhere+=` and (name like '%${keyword}%')`;
                        }
                        let condition=`xmxx='${xmid}' ${common[type]}`;
                        if(vbukr == '1200')
                        {
                            condition =`(xmxx='${xmid}' or id in ('a99202443869694O1bMx','a9920247B7311EFf0zmc')) ${common[type]}`;
                        }

                        arr=fcs.cqlQuery("fydzcx",`select * from fydzcx where ${condition} ${otherWhere} and name is not null and name !='' limit 20`,1);
                        for(let obj of arr){
                            obj.value=obj.name;
                            obj.option={text:obj.name};
                        }
                    },
                    base_jhyname(){
                        if(keyword){
                            otherWhere+=` and (name like '%${keyword}%')`;
                        }
                        let condition=`xmxx='${xmid}' ${common[type]}`;
                        arr=fcs.cqlQuery("fydzcx",`select * from fydzcx where ${condition} ${otherWhere} limit 20`,1);
                        for(let obj of arr){
                            obj.value=obj.name;
                            obj.option={text:obj.name};
                        }
                    },
                };
                search[type]();
                load(arr);
            },
            searchSelect(item,i,name,header){
                let type=name+"_"+header.field;
                this.console.log("searchSelect",item,i,type);
                let data=this.wzfy[name].data[i];
                let copy=this.wzfy[name].copy[header.field];
                if(type=="fywl_wlmc"){
                    copy.copied=(item)=>{
                        item.sysl=item.sl-item.yfhsl;
                    };
                }
                let select={
                    base_shdz(){
                        fus.copyObject(item,data,copy);
                    },
                    fywl_wlmc(){
                        fus.copyObject(item,data,copy);
                    },
                    fywl_jhyname(){
                        fus.copyObject(item,data,copy);
                    },
                };
                select[type]();
            },
            showSearch(i,name,header){
                let type=name+"_"+header.field;
                this.console.log("showSearch",i,type);

                if(this.wzfy.base.data[0].fylx ==""){
                    this.warnMsg("请先选择发运类型");
                    return false;
                }
                this.wzfy[name].index=i;
                this.wzfy.select.header=this.wzfy[name].select[header.field].header;
                this.wzfy.select.type=type;
                this.wzfy.select.single=this.wzfy[name].select[header.field].single;
                this.wzfy.select.show=true;
                
            },
            showSearchBtn(){
                let headerfield ="wlmc";
                let name ="fywl";
                let type="fywl_wlmc";
                if(this.wzfy.base.data[0].fylx ==""){
                    this.warnMsg("请先选择发运类型");
                    return false;
                }

                let i = this.wzfy.fywl.data.length-1;

                if(i<0){
                    this.addRow("fywl");
                    i=0;
                }
                this.wzfy[name].index=i;
                this.wzfy.select.header=this.wzfy[name].select[headerfield].header;
                this.wzfy.select.type=type;
                this.wzfy.select.single=this.wzfy[name].select[headerfield].single;
                this.wzfy.select.show=true;
                this.wzfy.select.title=this.wzfy[name].select[headerfield].title;
                this.wzfy.select.fylx=this.wzfy.base.data[0].fylx;

            },
            loadSelect(option){
                let fcs=this.changeFcs();
                let type=this.wzfy.select.type;
                let vbukr=this.wzfy.vbukr;
                this.console.log("loadSelect.type",type);
                let xmid=this.wzfy.detailId;
                let result={list:[],total:0};
                let where="";
                let keyword=option.keyword;
                let current=option.current||1;
                let size=100000;
                let wlmc=this.wzfy.fywl.select.wlmc;
                let common={
                    fywl_wlmc:wlmc.condition+wlmc.kcqk,
                    base_shdz:this.wzfy.base.select.shdz.condition,
                };

                let yxzdata = this.wzfy.fywl.data;
                let fylxquery = this.wzfy.base.data[0].fylx;

                let select={
                    base_shdz(){
                        if(keyword){
                            where=` and (name like '%${keyword}%')`;
                        }
                        let condition=`xmxx='${xmid}' ${common[type]}`;
                        if(vbukr == '1200')
                        {
                          
                            condition =`(xmxx='${xmid}' or id in ('a99202443869694O1bMx','a9920247B7311EFf0zmc')) ${common[type]}`;
                        
                        }

                        result.list=fcs.cqlQuery("fydzcx",`select * from fydzcx where ${condition} ${where} and name is not null and name !='' limit ${(current-1)*size},${current*size}`,1);
                        result.total=fcs.cqueryCount("fydzcx",`${condition} ${where}`,1);
                    },
                    fywl_wlmc(){
                        if(keyword){
                            where=` and (name like '%${keyword}%' or wlbh like '%${keyword}%' or wlsx like '%${keyword}%' or pc like '%${keyword}%')  and  (wlzt is null or wlzt != '已发货')  and  (ifnull(sjbm,wlbh)  = substring(material,9) )  and sl>ifnull(fhsl+0,0)  and wlbh not like '900000000%' `;
                        }

                        let pzglIdStr="";
                        for(let yxzObj of yxzdata)
                        {
                            let pzglId = yxzObj.pzgl;
                            if(pzglId != undefined && pzglId !='' && pzglId != null)
                            {
                                pzglIdStr = pzglIdStr + ",'"+ pzglId + "'";
                                

                            }



                        }

                        if(pzglIdStr != undefined && pzglIdStr !='' && pzglIdStr != null)
                        {
                            where = where + " and id not in (" + pzglIdStr.substring(1) + ")";

                        }

                        let condition=`xmxx='${xmid}' ${common[type]}`;
                        // result.list=fcs.cqlQuery("pzgl",`select * from pzgl where ${condition} ${where} ${wlmc.orderBy} limit ${(current-1)*size},${current*size}`,1);
                        result.list=fcs.cqlQuery("pzgl",`select pzgl.*,case when wlbh ='1200419726' and "${fylxquery}"!="直发现场" then "1200419726需要提交直发现场"   when wlbh ='1200419721' and "${fylxquery}"!="直发现场" then "1200419721需要提交直发现场"  when wlbh ='1200419778' and "${fylxquery}"!="直发现场" then "1200419778需要提交直发现场"  when kcqk='9999' and "${fylxquery}"!="直发现场" then "非直发现场不能能选择库存属性9999的物资"  when  wlbh !='1200419726' and  wlbh !='1200419778' and wlbh !='1200419721' and  kcqk!='9999' and "${fylxquery}"="直发现场" then "直发现场只能选择库存属性9999物资" when cpwlz in ('11501','30601','30602','9011206')  then CONCAT ('物料组',cpwlz,'为虚拟物料,不允许发货,请先变更')  when  wlsjlx ='打包物料'  then  '打包物料不允许发货,请先拆包'    when   sfhtxfzj = '是'  then  '整机物料不允许发货,请先变更'     else '' end as fhxx from pzgl left join (select matkl cpwlz,cpdm cpcpdm from product where is_deleted ='0' and cpdm in (select ifnull(sjbm,wlbh) from pzgl where is_deleted ='0' and xmxx ='${xmid}' and wlbh !='9000000005' and wlbh !='9000000005' group by ifnull(sjbm,wlbh) )) a on a.cpcpdm = ifnull(sjbm,pzgl.wlbh) where ${condition}   ${where} ${wlmc.orderBy} limit ${(current-1)*size},${current*size}`,1);
                        
                        result.total=result.list.length;
                        for(let wl of result.list){
                            wl.kfysl=wl.sl-wl.fhsl;
                        }
                    },
                    base_jhyname(){
                        
                        result.list=fcs.cqlQuery("ccuser",`select * from ccuser where is_deleted='0' and (id in (select  distinct  jhy from jhywh where is_deleted ='0' ) or  id in (select  distinct jhy from qdcbzx where is_deleted ='0' ) or id in (select  distinct  jhy from qdcbzx where is_deleted ='0' ) or id in (select  distinct  xactjhy from qdcbzx where is_deleted ='0' ) or id in (select  distinct  xactjhy2 from qdcbzx where is_deleted ='0' ) or id in (select  distinct  hxjhy1 from qdcbzx where is_deleted ='0' )  or id in (select  distinct  hxjhy2 from qdcbzx where is_deleted ='0' ))`,1);

                    },
                };
                select[type]();
                return result;
            },
            setSelect(items,obj){
                let type=this.wzfy.select.type;
                let types=type.split("_");
                let name=types[0];
                let field=types[1];
                let num=items.length;
                let single=this.wzfy.select.single;
                if(num==0){
                    this.warnMsg(this.wzfy[name].select[field].error);
                    obj.close=false;
                }else{
                    let i=this.wzfy[name].index;
                    let total=this.wzfy[name].data.length;
                    let copy=this.wzfy[name].copy[field];
                    if(type=="fywl_wlmc"){
                        copy.copied=(item)=>{
                            item.sysl=item.sl-item.yfhsl;
                        };
                    }
                    this.console.log("setSelect",type,single,i,total);
                    if(single){
                        fus.copyObject(items[0],this.wzfy[name].data[i],copy);
                    }else{
                        let j=0;
                        for(;i<total;i++){
                            let item=items[j];
                            if(item){
                                fus.copyObject(item,this.wzfy[name].data[i],copy);
                                j++;
                            }else{
                                break;
                            }
                        }
                        let more=items.slice(j);
                        if(more.length>0){
                            this.addRow(name,num-1,(data,index)=>{
                                fus.copyObject(more[index],data,copy);
                            });
                        }
                    }
                    obj.close=true;
                }
            },
            closeSelect(val) {
                this.wzfy.select.show = val;
            },
            isDisabled(header){
                if(header.readonly!=undefined){
                    return header.readonly;
                }
                return false;
            },
            inputType(header){
                if(header.type){
                    return header.type;
                }
                return "text";
            },
            dataInput(item,name,header){
                let type=name+"_"+header.field;
                this.console.log("dataInput",type,item[header.field]);
                if(type=="fywl_sqfysl"){
                    let sqfysl=item.sqfysl*1
                    if(sqfysl>item.sl){
                        item.sqfysl=item.sl*1;
                    }
                    if(sqfysl<1){
                        item.sqfysl=1;
                    }
                }
            },
            dataBlur(item,name,header){
                let fcs=this.changeFcs();
                let type=name+"_"+header.field;
                this.console.log("dataBlur",type,item,item[header.field]);
                let xmid=this.wzfy.detailId;
                let copy=this.wzfy[name].copy[header.field];
                if(type=="fywl_wlmc"){
                    copy.copied=(item)=>{
                        item.sysl=item.sl-item.yfhsl;
                    };
                }
                let wlmc=this.wzfy.fywl.select.wlmc;
                let common={
                    fywl_wlmc:wlmc.condition+wlmc.kcqk,
                    base_shdz:this.wzfy.base.select.shdz.condition,
                };
                let list=[];
                let select={
                    base_shdz(){
                        let condition=`xmxx='${xmid}' ${common[type]}`;
                        list=fcs.cquery("fydzcx",`${condition} and name='${item.shdz}'`,1);
                    },
                    fywl_wlmc(){
                        // let condition=`xmxx='${xmid}' ${common[type]}`;
                        // list=fcs.cquery("pzgl",`${condition} and name='${item.wlmc}'`,1);
                    },
                    base_jhyname(){
                        // list=fco.open().select().from("ddrkxx").sql(`select id,name from ccuser where is_deleted ='0' limit 1`);
                    },
                };
                select[type]();
                if(list.length>0){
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
            },
            addRow(type,n=1,format=()=>{}){
                this.console.log("addBgmx",type,n);
                let empty=this.wzfy[type].empty;
                for(let i=0;i<n;i++){
                    let newData={...empty};
                    format(newData,i);
                    this.wzfy[type].data.push(newData);
                }
            },
            removeRow(r,name){
                let id=this.wzfy[name].data[r].id;
                if(id){
                    this.wzfy.fywl.dels.push(id);
                }
                this.wzfy[name].data.splice(r,1);
            },
            validate(){
                let tabs=this.wzfy.tabs;
                let test=()=>{return "";};
                for(let tab of tabs){
                    let item=this.wzfy[tab];
                    this.console.log("validate",tab,item.data);
                    for(let data of item.data){
                        for(let n=1;n<=item.length;n++){
                            let header=item.items['f'+n];
                            let val=data[header.field];
                            if(header.show&&header.required){
                                if(!val){
                                    this.console.warn("validate.required",header.label,header.placeholder);
                                    this.warnMsg((header.placeholder||(header.label+"必填")));
                                    this.wzfy.tab=tab;
                                    return false;
                                }
                            }
                            let validate=header.validate||test;
                            let err=validate(val,data);
                            if(err){
                                this.console.warn("validate.other",header.label,err);
                                this.warnMsg(err);
                                this.wzfy.tab=tab;
                                return false;
                            }
                        }
                    }
                    this.console.log("validated",tab);
                }
                return true;
            },
            doSave(){
                this.isButtonDisabled = true;
                this.fullscreenLoading = true;
            //   let fcs=this.changeFcs();
            //    let xmid=this.wzfy.detailId;
            //    let wlsl = this.wzfy.fywl.data.length;
               const wlIds = this.wzfy.fywl.data.map(item => item.pzgl);
               if(wlIds.some((id, index) => wlIds.indexOf(id) !== index)){
                this.errorMsg("物料不能重复！");
                this.console(wlIds);
                this.isButtonDisabled = false;
                return;
               }
            //    let wlmc=this.wzfy.fywl.select.wlmc;
            //    let common=this.wzfy.fywl.select.wlmc.condition+wlmc.kcqk;
            //    let arr=fcs.cqlQuery("fydzcx",`select * from pzgl where xmxx='${xmid}' ${common}`);
            //    let isOk = false; //数量与发运数量不一致标识
               for(let wlgl of this.wzfy.fywl.data){
                if(wlgl.sl != wlgl.sqfysl){
                //   isOk = true;
                  break;
                }
              }
            //    if(wlsl != arr.length || isOk){
                let sfjr = false;
                if(sfjr){
                    this.wzfy.base.data[0]["sfxysp"] = '是';
                  // console.log(this.wzfy.base.data[0]);
                  //  this.errorMsg("物料数量与查询结果不一致！");
                  //  return;
                  this.$confirm('同鑫给个内容, 是否继续?', '提示', {
                    confirmButtonText: '确定',
                    cancelButtonText: '取消',
                    type: 'warning'
                  }).then(() => {
                    let base=this.wzfy.base.data[0];
                      if(base.id){
                          this.doUpdate();
                      }else{
                          this.doCreate();
                      }
                  }).catch(() => {
                    this.$message({
                      type: 'info',
                      message: '已取消'
                    });          
                  });


              }else{
                let base=this.wzfy.base.data[0];
                if(base.id){
                    this.doUpdate();
                }else{
                    this.doCreate();
                }
                }
            },
            doCreate(){
                this.console.warn("doCreate");
                let fcs=this.changeFcs();
                if(this.validate()){
                    let fywl=this.wzfy.fywl.data;
                    if(fywl.length==0){
                        this.warnMsg("请添加发运物料！");
                        
                        this.isButtonDisabled = false;

                        return false;
                    }
                    let base=this.wzfy.base.data[0];
                    let system=this.wzfy.system.data[0];
                    let other=this.wzfy.other.data[0];
                    let user=this.getBaseObject();
                    let wzfy={...base,...other,...system,...user};
                    let fyjhrq=base.fyjhrq;
                    if(fyjhrq.getFullYear){
                        wzfy.fyjhrq=fyjhrq.getFullYear()+"-"+(fyjhrq.getMonth()+1)+"-"+fyjhrq.getDate();
                    }
                    let res=fcs.insert("wzfy",[wzfy]);
                    fcs.cqlQuery("wzfy","update wzfy set fyjhrq='"+wzfy.fyjhrq+"' where id='"+wzfy.id+"'");
                    if(!res.result){
                        this.errorMsg("发运管理提交失败："+res.returnInfo);
                        return false;
                    }
                    for(let wl of fywl){
                        wl.fygl=wzfy.id;
                        wl.fyglzx=wzfy.id;
                    }

                    // let res2=fco.callJava().class("Fyjh").method("sendFYJH").params().string(wzfy.id).send();

                    // let params = [
                    //                 {
                    //                   argType: "java.lang.String",
                    //                   argValue: JSON.stringify(fywl)
                    //                 }, 
                    //                 {
                    //                   argType: "java.lang.String",
                    //                   argValue: wzfy.id
                    //                 },
                                    
                    //               ];

                    let res2=fco.callJava().class("Fyjh").method("insertFymxList").params().string(JSON.stringify(fywl),wzfy.id).send();
  
                    this.fullscreenLoading = false;
                    if(res2.data && res2.data !="提交发运计划成功!"){
                        this.errorMsg("发运提交失败："+res2.data);
                    }else{
                        this.successMsg(res2.data);
                        fus.refreshList();
                        fcs.endTest();
                        this.doCancel();
                        this.reset();
                        
                    }
                    // fus.refreshList();
                    //fcs.endTest();
                    // this.doCancel();
                    // this.reset();
                }else{
                    this.isButtonDisabled = false;
                }
            },
            reEdit(id){
                let wzfy=fco.open().select().from("wzfy").id(id);
                for(let f in wzfy){
                    if(wzfy[f]==null){
                        delete wzfy[f];
                    }
                }
                let xmxx=this.wzfy.xmxx;
                if(!wzfy.fyjhrq){
                    wzfy.fyjhrq=this.formatDateString(xmxx.xmccrq);
                }
                let userId=this.wzfy.userId;
                let user=fco.open().select().from("ccuser").id(userId);
                wzfy.fywtr=userId;
                wzfy.fywtrxm=user.name;
                this.wzfy.base.data=[wzfy];
                let fywl=fco.open().select().from("fywl").where("fygl='"+id+"' and is_deleted=0").list();
                for(let wl of fywl){
                    for(let f in wl){
                        if(wl[f]==null){
                            delete wl[f];
                        }
                    }
                }
                this.wzfy.fywl.data=fywl;
            },
            doUpdate(){
                this.console.warn("doUpdate");
                let fcs=this.changeFcs();
                if(this.validate()) {
                    let fywl = this.wzfy.fywl.data;
                    if (fywl.length == 0) {
                        this.warnMsg("请添加发运物料！");
                        return false;
                    }
                    let base=this.wzfy.base.data[0];
                    let system=this.wzfy.system.data[0];
                    let other=this.wzfy.other.data[0];
                    let user=this.getBaseObject();
                    let wzfy={...base,...other,...system,...user};
                    let fyjhrq=base.fyjhrq;
                    if(fyjhrq.getFullYear){
                        wzfy.fyjhrq=fyjhrq.getFullYear()+"-"+(fyjhrq.getMonth()+1)+"-"+fyjhrq.getDate();
                    }

                    let res = fcs.update("wzfy", [wzfy]);
                    if (!res.result) {
                        this.errorMsg("发运管理提交失败：" + res.returnInfo);
                        return false;
                    }
                    let adds=[];
                    let updates=[];
                    for (let wl of fywl) {
                        wl.fygl = wzfy.id;
                        wl.fyglzx = wzfy.id;
                        if(wl.id){
                            updates.push(wl);
                        }else{
                            adds.push(wl);
                        }
                    }
                    if(adds.length>0){
                        res = fcs.insert("fywl", adds);
                        if (!res.result) {
                            this.errorMsg("发运物料明细创建失败：" + res.returnInfo);
                            return false;
                        }
                    }
                    if(updates.length>0){
                        res = fcs.update("fywl", updates);
                        if (!res.result) {
                            this.errorMsg("发运物料明细修改失败：" + res.returnInfo);
                            return false;
                        }
                    }
                    let dels=this.wzfy.fywl.dels;
                    if(dels.length>0){
                        let ids=dels.join("','");
                        res.result=fco.open().executeSql(`update fywl set is_deleted=1 where id in ('${ids}')`);
                        if (!res.result) {
                            this.errorMsg("发运物料明细删除失败" );
                            return false;
                        }
                    }
                    this.successMsg("提交成功！");
                    let res2 = fco.callJava().class("Fyjh").method("sendFYJH").params().string(wzfy.id).send();
                    if (!res2.result) {
                        console.error(res2.returnInfo, res2.stackTrace);
                    }
                    /*fus.refreshList();
                    this.doCancel();*/
                }
            },
            doCancel(){
                this.console.log("this.elePropObj.dialogTitle",this.elePropObj);
                fus.closeDialog(this.elePropObj.dialogTitle);
            },
            testLog(){
                if(this.isLocal()){
                    this.console=console;
                    this.test.show=true;
                }
            },
            reset(){
                if(fus.isLocal()){
                    this.wzfy.base.data=[{...this.wzfy.base.empty}];
                    this.wzfy.fywl.data=[{...this.wzfy.fywl.empty}];
                    this.loadBaseData();
                }
            },
            getBaseObject(type = "insert") {
                let userId = this.wzfy.userId;
                if (type == "update") {
                    return {lastModified: userId};
                }
                return {ownerid: userId, createbyid: userId, lastModified: userId};
            },
            isLocal(){
                return fus.isLocal();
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
    .wzfy,.wzfy *{
        box-sizing: border-box;
    }
    .wzfy {
        position: relative;
        height: 100%;
        width: 98%;
        padding: 5px !important;
        margin: auto;
    }
    .wzfy-loading-rich-text{
        position: absolute;
        top: 50%;
        left: 50%;
        z-index: 2100;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        pointer-events: none;
        max-width: 88%;
    }
    .wzfy-loading-rich-text-line{
        line-height: 1.7;
        white-space: nowrap;
        text-align: center;
        padding: 8px 18px;
        border-radius: 999px;
        background: rgba(255, 244, 244, 0.96);
        color: #d33a31;
        box-shadow: 0 8px 24px rgba(211, 58, 49, 0.16);
        border: 1px solid rgba(211, 58, 49, 0.18);
        font-size: 14px;
    }
    .wzfy-loading-rich-text-line--accent{
        color: #d33a31;
    }
    .wzfy-loading-rich-text-line--strong{
        font-weight: 700;
        background: rgba(255, 236, 236, 0.98);
        border-color: rgba(211, 58, 49, 0.28);
        box-shadow: 0 10px 26px rgba(211, 58, 49, 0.22);
    }
    .wzfy .btnsBox{
        text-align: right;
    }
    .wzfy .addBtn{
        margin-left: 0px;
        color:#409eff;
        cursor: pointer;
    }
    .wzfy .center{
        text-align: center;
    }
    .wzfy .star{
        color:red;
    }
    .wzfy .el-input__inner[type="number"]{
        padding-right:0px;
    }
    .searchList{
        width: auto !important;
    }


</style>
