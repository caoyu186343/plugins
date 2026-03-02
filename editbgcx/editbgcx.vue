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
          <el-tab-pane
            v-for="(name, index) in bgcx.listTabs"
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
                    v-for="(header, index) in bgcx[name].header"
                    :key="index"
                    :width="header.width"
                  >
                    <template slot="header">
                      <div class="center">
                        {{ header.label }}
                      </div>
                    </template>
                    <template slot-scope="scope">
                      <el-input
                        v-model="scope.row[header.field]"
                        :size="bgcx.size.input"
                        :disabled="isDisabled(header, scope.row)"
                        :readonly="isDisabled(header, scope.row)"
                        :type="inputType(header, scope.row)"
                        :clearable="header.type != 'number'"
                        @input="dataInput(scope.row, name, header)"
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
        <el-link :underline="false" style="padding: 0 1em">
          变更结果：{{ bgcx.bgjg }}
        </el-link>
        <el-button
          :size="bgcx.size.button"
          style="margin: 1em"
          @click="doCancel"
          >取消</el-button
        >
        <el-button
          type="primary"
          :size="bgcx.size.button"
          :loading="bgcx.loading"
          style="margin: 1em"
          icon="el-icon-s-check"
          @click="doApproval"
          :disabled="isButtonDisabled"
          >提交审批</el-button
        >
      </el-col>
    </el-row>
    <select-dialog
      :show="bgcx.select.show"
      :title="bgcx.select.title"
      :search="loadSelect"
      :header="bgcx.select.header"
      :single="bgcx.select.single"
      @confirm="setSelect"
      @close="closeSelect"
    >
    </select-dialog>

    <slot :data="bgcx"></slot>
  </div>
</template>
  
  <script>
import axios from "../../utils/http";
import { fccopen as fco } from "../../utils/fccopen";
import { fengerUtils as fus } from "../../utils/fengerUtils";
import dataEdit from "../../common/dataEdit.vue";
import selectDialog from "../../common/selectDialog.vue";

export default {
  name: "bgcx",
  components: {
    dataEdit,
    selectDialog,
  },
  props: {
    elePropObj: {
      type: Object,
      default: () => ({
        username: "sandbox.dev@hollysys.com",
        password: "Admin2023!",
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
        start() {},
        end() {},
        warn() {},
        error() {},
      },
      isButtonDisabled: false,
      test: {
        show: false,
        logs: [],
      },
      bgcx: {
        loading: false,
        size: {
          input: "small",
          table: "small",
          button: "small",
        },
        xmid: "",
        detailId: "a0120239A3F7CBB1zPci",
        userId: "0052022C312B2C9XDI7v",
        xmxx: {},
        select: {
          show: false,
          header: [],
          type: "",
          single: false,
        },
        bgjg: "________",
        listTabs: ["bgrg", "bgfy", "bgwl"],
        tab: "base", //base,bgrg,bgfy,bgwl
        base: {
          length: 19,
          span: 8,
          data: {
            fqrxm: "",
            fqrcybh: "",
            sszz: "",
            lsh: "系统自动生成",
            fqsj: "",
            xmbh: "",
            xmbm: "",
            xmmc: "",
            ywlx: "",
            htbh: "",
            xmssgs: "",
            gljyxmh: "",
            xmzt: "",
            dqlcb: "",
            xmjl: "",
            xmjlmc: "",
            dqlcbrq: "",
            xsjl: "",
            qybm: "",
            fj: "",
            bgyy: "",
            bgyysm: "",
          },
          items: {
            f17: {
              field: "bgyy",
              label: "变更原因选项",
              type: "select",
              show: true,
              readonly: false,
              required: true,
              placeholder: "请选择变更原因选项",
              options: [
                "设计变更",
                "采购问题",
                "自产品缺陷问题",
                "客户无法签订合同",
                "项目管理问题",
                "物资借用",
                "自产品停产替换（批量处理）",
                "灵活用工",
              ],
            },
            f18: {
              field: "bgyysm",
              label: "变更原因说明",
              type: "text",
              show: true,
              readonly: false,
              required: true,
              placeholder: "请输入变更原因说明",
              span: 8,
            },
            f1: {
              field: "fqrxm",
              label: "发起人姓名",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f2: {
              field: "fqsj",
              label: "发起时间",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f3: {
              field: "sszz",
              label: "所属组织",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f4: {
              field: "lsh",
              label: "流水号",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f7: {
              label: "业务类型",
              field: "ywlx",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f8: {
              label: "合同编号",
              field: "htbh",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f9: {
              label: "项目所属公司",
              field: "xmssgs",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f10: {
              label: "关联交易项目号",
              field: "gljyxmh",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f11: {
              label: "项目状态",
              field: "xmzt",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f12: {
              label: "当前里程碑",
              field: "dqlcb",
              type: "text",
              show: true,
              readonly: true,
              required: false,
            },
            f5: {
              field: "xmbm",
              label: "项目编号",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f6: {
              field: "xmmc",
              label: "项目名称",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f19: {
              field: "fj",
              label: "附件(变更单等)",
              type: "file",
              show: true,
              readonly: false,
              required: false,
              button: "选择附件",
              placeholder: "请选择附件",
              span: 8,
            },
            f14: {
              label: "项目经理",
              field: "xmjlmc",
              type: "text",
              show: true,
              readonly: true,
              required: false,
            },
            f13: {
              label: "当前里程碑日期",
              field: "dqlcbrq",
              type: "text",
              show: true,
              readonly: true,
              required: false,
            },
            f15: {
              label: "销售经理",
              field: "xsjl",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
            f16: {
              label: "签约部门",
              field: "qybm",
              type: "text",
              show: false,
              readonly: true,
              required: false,
            },
          },
        },
        bgrg: {
          label: "变更人工",

          copy: {
            xmzymc: {
              fields: ["id@zymc", "name@xmzymc", "sygzlbl@sygzbl", "zyzb"],
            },
            cpxmc: {
              fields: ["id@cpx", "name@cpxmc", "cpxyjzcb"],
            },
          },
          index: -1,
          select: {
            xmzymc: {
              single: false,
              title: "选择项目作业",
              error: "请至少选择一条项目作业！",
              header: [
                {
                  label: "作业序号",
                  field: "zyxh",
                },
                {
                  label: "作业名称",
                  field: "name",
                },
                {
                  label: "作业占比(%)",
                  field: "zyzb",
                },
                {
                  label: "已填报工作量比例",
                  field: "ytbgzbls",
                },
                {
                  label: "剩余工作比例",
                  field: "sygzblwb",
                },
              ],
            },
            cpxmc: {
              single: false,
              title: "选择产品线",
              error: "请至少选择一条产品线！",
              header: [
                {
                  label: "产品线名称",
                  field: "name",
                },
                {
                  label: "产品线预计总成本",
                  field: "cpxyjzcb",
                },
              ],
            },
          },

          data: [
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
          header: [
            {
              label: "作业名称",
              required: true,
              readonly: true,
              field: "xmzymc",
              type: "search",
              placeholder: "请选择项目作业",
            },
            {
              label: "产品线",
              required: true,
              readonly: true,
              field: "cpxmc",
              type: "search",
              placeholder: "请选择产品线",
            },
            {
              label: "剩余工作比例（%）",
              required: false,
              readonly: true,
              field: "sygzbl",
              type: "number",
            },
            {
              label: "变更工作比例（%）",
              required: true,
              readonly: false,
              field: "bggzbl",
              type: "number",
              max: 0,
              step: 0.1,
              validate(val) {
                if (val * 1 == 0) {
                  return "变更工作比例不能为0";
                }
                return "";
              },
            },
            {
              label: "变更后剩余比例（%）",
              required: false,
              readonly: true,
              field: "bghsybl",
              type: "number",
            },
          ],
        },
        bgfy: {
          label: "变更费用",

          copy: {
            fymc: {
              fields: ["id@fygl", "name@fymc", "je", "ye@bgqje", "je@bghfy"],
            },
          },
          index: -1,
          select: {
            fymc: {
              single: false,
              title: "选择费用管理",
              error: "请至少选择一条费用管理！",
              header: [
                {
                  label: "费用名称",
                  field: "name",
                },
                {
                  label: "金额",
                  field: "je",
                },
                {
                  label: "已发生金额",
                  field: "yfsje",
                },
                {
                  label: "余额",
                  field: "ye",
                },
                {
                  label: "变更余额",
                  field: "bgje",
                },
                {
                  label: "变更后金额",
                  field: "bghje",
                },
              ],
            },
          },

          data: [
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
          header: [
            {
              label: "费用管理",
              required: true,
              readonly: true,
              field: "fymc",
              type: "search",
              placeholder: "请选择费用管理",
            },
            {
              label: "金额（元）",
              required: false,
              readonly: true,
              field: "je",
              type: "number",
            },
            {
              label: "剩余金额（元）",
              required: false,
              readonly: true,
              field: "bgqje",
              type: "number",
            },
            {
              label: "变更金额（元）",
              required: true,
              readonly: false,
              field: "bged",
              type: "number",
              validate(val) {
                if (val * 1 == 0) {
                  return "变更金额不能为0";
                }
                return "";
              },
            },
            {
              label: "变更后金额（元）",
              required: false,
              readonly: true,
              field: "bghfy",
              type: "number",
            },
          ],
        },
        bgwl: {
          label: "变更物料",
          copy: {
            wlmc: {
              // fields:["id@pzgl","name@wlmc","wlbh@wlbm","sl","dw","sl@bghsl","wlsx"]
              fields: [
                "id@pzgl",
                "name@wlmc",
                "wlbh@wlbm",
                "sl",
                "dw",
                "sl@bghsl",
                "wlsx",
                "wlzcb",
                "htbh",
                "cpx",
              ],
            },
            xmwl: {
              fields: ["name@wlmc", "cpdm@wlbm"],
            },
            wl2pzgl: {
              fields: [
                "name",
                "cpdm@wlbh",
                "sl",
                "vrkme@dw",
                "beskz@cglx",
                "sfyx",
                "productprice@bzjg",
                "werks@gcbm",
                "vendor@sccj",
                "groes@gg",
                "normt@ybxh",
                "jhjhsj",
                "webaz@shsj",
              ],
            },
          },
          index: -1,
          select: {
            wlmc: {
              single: false,
              title: "选择物料",
              error: "请至少选择一条物料！",
              header: [
                {
                  label: "物料名称",
                  field: "name",
                },
                {
                  label: "物料编码",
                  field: "wlbh",
                },
                {
                  label: "物料属性",
                  field: "wlsx",
                },
                {
                  label: "数量",
                  field: "sl",
                },
                {
                  label: "单位",
                  field: "dw",
                },
              ],
            },
            xmwl: {
              single: false,
              title: "选择项目物料",
              error: "请至少选择一条项目物料！",
              header: [
                {
                  field: "name",
                  label: "物料名称",
                },
                {
                  field: "cpdm",
                  label: "物料编码",
                },
                {
                  field: "vrkme",
                  label: "销售单位",
                },
                {
                  field: "beskz",
                  label: "采购类型",
                },
                {
                  field: "sfyx",
                  label: "是否优选",
                },
                // {
                //     field:"werks",
                //     label:"工厂编码",
                // },
                {
                  field: "vendor",
                  label: "生产厂家",
                },
                {
                  field: "groes",
                  label: "大小/量纲",
                },
                {
                  field: "normt",
                  label: "型号",
                },
              ],
            },
          },

          data: [
            {
              wlmc: "",
              pzgl: "",
              wlbm: "",
              sl: "",
              bgsl: "",
              bghsl: "",
              dw: "",
              sfbg: "",
              isPzgl: false,
            },
          ],
          header: [
            {
              label: "物料名称",
              type: "search",
              required: true,
              readonly: true,
              field: "wlmc",
              placeholder: "请选择物料",
            },
            {
              label: "物料编码",
              required: false,
              readonly: true,
              field: "wlbm",
            },
            {
              label: "数量",
              required: false,
              readonly: true,
              field: "sl",
              type: "number",
            },
            {
              label: "变更数量",
              required: true,
              readonly: false,
              field: "bgsl",
              type: "number",
              // min:0,
              validate(val) {
                if (val * 1 == 0) {
                  return "变更数量不能为0";
                }
                return "";
              },
            },
            {
              label: "变更后数量",
              required: false,
              readonly: true,
              field: "bghsl",
              type: "number",
            },
            {
              label: "合同编号",
              required: true,
              readonly: true,
              field: "htbh",
              type: "select",
              options: [""],
              validate(val) {
                if (val == "") {
                  return "请选择合同编号";
                }
                return "";
              },
            },
            {
              label: "产品线",
              required: true,
              readonly: true,
              field: "cpx",
              type: "select",
              options: [],
              validate(val) {
                if (val == "") {
                  return "请选择产品线";
                }
                return "";
              },
            },
            {
              label: "单位",
              required: false,
              readonly: true,
              field: "dw",
            },
          ],
          excel: {
            show: false,
            headers: [],
            data: {
              list: [],
              percent: {
                value: 0,
                text: "正在准备导入",
              },
            },
            errors: [],
          },
        },
        fb: {
          label: "新增分包",
          span: 8,
          length: 8,
          loading: false,
          show: false,
          items: {
            f1: {
              label: "分包名称",
              field: "name",
              type: "select",
              show: true,
              readonly: false,
              required: true,
              placeholder: "请选择分包名称",
              options: [
                "安装材料分包",
                "监控系统分包",
                "盘柜分包",
                "大屏分包",
                "智能前端分包",
                "仪表箱分包",
                "仪表墙分包",
                "操作台分包",
                "光纤熔接",
                "安装费分包",
                "安装补税差分包",
                "组态调试分包",
                "维修分包",
                "设计服务分包",
                "关联交易-分包料",
                "关联交易-分包费",
              ],
            },
            f2: {
              label: "分包价格（不含税）(元)",
              field: "fbjg",
              type: "number",
              show: true,
              readonly: false,
              required: false,
              placeholder: "请输入分包价格",
            },
            f3: {
              label: "开始执行时间",
              field: "zxsj",
              type: "date",
              show: true,
              readonly: false,
              required: false,
              placeholder: "请选择开始执行时间",
            },
            f9: {
              label: "采购组",
              field: "cgz",
              type: "select",
              options: ["采购组1", "采购组2", "采购组3"],
              show: true,
              readonly: false,
              required: false,
              placeholder: "请选择采购组",
            },
            f4: {
              label: "是否立即采购",
              field: "sfljcg",
              type: "select",
              required: true,
              options: [
                {
                  value: "是",
                  label: "是",
                },
                {
                  value: "否",
                  label: "否",
                },
              ],
              show: true,
              readonly: false,
              placeholder: "请选择是否立即采购",
            },
            f5: {
              label: "成本要素",
              field: "cbys",
              type: "select",
              required: false,
              options: ["成本要素1", "成本要素2", "成本要素3"],
              show: false,
              readonly: false,
              placeholder: "请选择成本要素",
            },
            f6: {
              label: "币种",
              field: "currency",
              type: "select",
              options: [],
              show: true,
              readonly: false,
              required: false,
              placeholder: "请输入币种",
            },
            f7: {
              label: "税率",
              field: "slv",
              type: "select",
              options: ["6%", "9%", "13%"],
              show: true,
              readonly: false,
              required: false,
              placeholder: "请选择税率",
            },
            f8: {
              label: "分包说明（附件）",
              field: "fbsm",
              type: "fileDialog",
              required: false,
              show: true,
              readonly: false,
              placeholder: "请选择分包说明（附件）",
              button: "选择附件",
              limit: 999,
            },
          },
          empty: {
            name: "",
            fbjg: "",
            zxsj: "",
            cgz: "",
            currency: "CNY",
            wlz: "",
            cbys: "",
            fbsm: "",
            xmxx: "",
            createbyid: "",
            ownerid: "",
            lastmodifybyid: "",
            sl: "0",
            bgsl: "1",
            bghsl: "1",
            slv: "",
            spzt: "未审批",
            sfljcg: "",
          },
          data: {
            name: "",
            fbjg: "",
            zxsj: "",
            cgz: "",
            currency: "CNY",
            wlz: "",
            cbys: "",
            fbsm: "",
            xmxx: "",
            createbyid: "",
            ownerid: "",
            lastmodifybyid: "",
            sl: "0",
            bgsl: "1",
            bghsl: "1",
            slv: "",
            spzt: "未审批",
            sfljcg: "",
          },
          list: [],
        },
        xmcpxzcpzk: {
          data: {},
        },
      },
      //自定义data结束
      fullscreenLoading: false,
      componentInfo: {
        component: "editbgcx-component",
        // 按钮
        compName: "编辑变更查询",
        icon: "#icon-anniu",
        sort: 1,
        bizType: "组件类型",
        compDesc: "替换标准的编辑变更查询",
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
        username: "sandbox.dev@hollysys.com",
        password: "Admin2023!",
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
    elePropObj: {
      handler(newObj, oldObj) {
        this.console.log(newObj, oldObj);
      },
      immediate: true,
      deep: true,
    },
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
      let fcs = this.changeFcs();
      fcs.init({
        username: this.elePropObj.username,
        password: this.elePropObj.password,
      });
      // fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
      let detailId = fus.getDetailId();
      fco
        .open()
        .log()
        .vue("eidtBgcx")
        .step("报价")
        .step("变更管理")
        .step("发起变更")
        .step("提交审批")
        .id(detailId)
        .create();
      if (detailId != "") {
        this.bgcx.detailId = detailId;
      }
      let userId = fus.getUserId();
      if (userId != "") {
        this.bgcx.userId = userId;
      }
      this.testLog();
      this.loadBaseData();
      window.fengerVue = this;
    },
    mountedInit() {
      console.warn(
        "页面加载完成：",
        fus.dateFormat("yyyy年MM月dd日 HH时mm分ss秒", new Date())
      );
      console.warn("当前组件：addBgcx.vue");
      //fus.hideClose("新建变更查询");
    },
    changeFcs() {
      return {
        init(option) {
          fco.init().username(option.username).password(option.password).init();
        },
        cqlQuery(table, sql) {
          return fco.open().select().from(table).sql(sql);
        },
        cquery(table, where) {
          return fco.open().select().from(table).where(where).list();
        },
        update(table, list) {
          for (let item of list) {
            item.CCObjectAPI = table;
          }
          let result = fco.open().update(table).set().list(list).execute();
          return { result, returnInfo: fco.message };
        },
        insert(table, list) {
          for (let item of list) {
            item.CCObjectAPI = table;
          }
          let result = fco.open().insert(table).values(list).execute();
          return { result, returnInfo: fco.message };
        },
        getOpenParams() {
          return fco.getOpenParams();
        },
        downloadFile(id) {
          fco.downloadFile(id);
        },
        cqueryOne(table, where) {
          return fco.open().select().from(table).where(where).one();
        },
        cqueryCount(table, where) {
          return fco.open().select().from(table).where(where).count();
        },
        beginTest() {
          fco.beginTest();
        },
        endTest() {
          fco.endTest();
        },
      };
    },
    loadBaseData() {
      let open = fco.open();
      let bgcxid = this.bgcx.detailId;
      console.log("bgcxid:" + bgcxid);
      //另外：提交变更审批的时候，把项目的一二三级费用审核人，更新至变更查询的一二三级费用审核人，这个审批工作流会用到
      let xmxx2bgcx = {
        xmjlfyshr: "yjfyshr",
        gcbjl: "ejfyshr",
        xmfyzsr: "sjfyshr",
      };
      let bgcxSql = `select bgcx.*,ccuser.name as xmjlmc,xmxx.werks
                 from bgcx
                left join ccuser on ccuser.id=bgcx.xmjl
                left join xmxx on xmxx.id=bgcx.xmbh and xmxx.is_deleted=0
                 where bgcx.id='${bgcxid}' and bgcx.is_deleted=0`;
      open.select().from("bgcx").sql(bgcxSql);
      let xmxx = fco.getOne() || { xmbh: xmid };
      console.log("loadBaseData.xmxx", xmxx);
      this.bgcx.xmxx = xmxx;
      //基本信息
      let base = this.bgcx.base.data;

      this.bgcx.xmid = xmxx.xmbh; //给项目id赋值
      let xmid = xmxx.xmbh;
      for (let field in xmxx) {
        if (field == "CCObjectAPI") {
          continue;
        }
        base[field] = xmxx[field];
      }
      for (let field in xmxx2bgcx) {
        let x2b = xmxx2bgcx[field];
        base[x2b] = xmxx[field];
      }
      let userId = this.bgcx.userId;
      let user = open.select().from("ccuser").id(userId);
      base.fqrxm = user.name;
      base.sszz = user.bmmc;
      this.baseDataFormat();
      base.xmssgs = xmxx.xmssgs;
      base.xmdgsdm = xmxx.xmdgsdm;
      base.xmjlmc = xmxx.xmjlmc;
      console.log("loadBaseData.base.data", this.bgcx.base.data);

      //变更人工
      let bgrg = fco
        .open()
        .select()
        .from("xmrg")
        .where(" is_deleted=0  and cb='" + bgcxid + "' ")
        .list();
      for (let rg of bgrg) {
        for (let f in rg) {
          if (rg[f] == null) {
            delete rg[f];
          }
        }
      }
      this.bgcx.bgrg.data = bgrg;
      console.log("load bgrg:" + bgrg);
      //变更费用
      let bgfy = fco
        .open()
        .select()
        .from("xmfy")
        .where(" is_deleted=0  and cbbg='" + bgcxid + "'")
        .list();
      for (let fy of bgfy) {
        for (let f in fy) {
          if (fy[f] == null) {
            delete fy[f];
          }
        }
      }
      this.bgcx.bgfy.data = bgfy;
      console.log("load bgfy:" + bgfy);

      //变更物料
      let sqlwl = `select pzgl.name as wlmc,pzgl.cpx,pzgl.htbh,xmwl.*
                from xmwl  
                inner join pzgl on pzgl.id=xmwl.pzgl 
                where xmwl.is_deleted=0  and bgcx= '${bgcxid}' `;
      // let bgwl = open.select().from("xmwl").sql(sqlwl)
      console.log(sqlwl);
      let bgwl = fco.open().select().from("xmwl").sql(sqlwl);

      //   console.log("load bgwl:"+JSON.stringify(bgwl));
      for (let wl of bgwl) {
        for (let f in wl) {
          if (wl[f] == null) {
            delete wl[f];
          }
        }
      }
      this.bgcx.bgwl.data = bgwl;
    },

    baseDataFormat() {
      let item = this.bgcx.base.data;
      item.dqlcbrq = fus.dateFormat("yyyy-MM-dd", item.dqlcbrq);
    },
    getUploadParams() {
      return fco.getOpenParams();
    },
    isInput(header, item) {
      let type = header.type;
      if (type) {
        return type == "text" || type == "number" || item.isPzgl;
      }
      return true;
    },
    inputType(header, item) {
      if (item.isPzgl && header.field == "wlmc") {
        return "text";
      }
      return header.type;
    },

    isDisabled(header, item) {
      if (header.field == "wlzcb" && item.isPzgl && item.wlbm == "9000000005") {
        // this.console.log("isDisabled",`readonly:${header.readonly},isPzgl:${item.isPzgl}`);
        return false;
      }
      if (header.readonly != undefined) {
        return header.readonly;
      }
      return false;
    },
    listFile() {
      return fco
        .open()
        .select("id,name,type,createdate")
        .from("File")
        .where(`ownerid='${this.bgcx.userId}' order by createdate desc`)
        .list();
    },
    downloadFile(fileId) {
      fco.downloadFile(fileId);
    },
    querySearch(keyword, load, name, header) {
      let xmid = this.bgcx.xmid;
      let arr = [];
      let otherWhere = "";
      let type = name + "_" + header.field;
      keyword = keyword || "";
      this.console.log("querySearch", type, keyword);
      let open = fco.open();
      switch (type) {
        case "bgwl_wlmc": {
          let werks = this.bgcx.xmxx.werks;
          if (keyword) {
            otherWhere += ` and (p.name like '%${keyword}%' or p.wlbh like '%${keyword}%')`;
          }
          let condition = `p.xmxx='${xmid}' and (p.spzt<>'审批中' or spzt is null) and p.is_deleted=0 and wlsx='项目物料' and (p.wlzt!='已发货' or p.wlzt is null)  `;
          this.console.log("querySearch", type, keyword);
          arr = open
            .select()
            .from("pzgl")
            .sql(
              `select p.*,w.STPRS_1 gccb,i.listprice as biaozhunjiage,ifnull(pro.wgplx,pro.sblx)  as prosblx from pzgl p left join product pro on p.wlbh = pro.cpdm and pro.is_deleted = '0' and pro.cpdm not like '900000000%' left join  wlgc  w on w.wlmc= pro.id and w.is_deleted ="0" and w.werks='${werks}' left join pricebookitem i on i.productid = pro.id where ${condition} ${otherWhere} limit 20`
            );
          for (let obj of arr) {
            obj.value = obj.name;
            let wlbh = obj.wlbh ? obj.wlbh + "-" : "";
            obj.option = { text: `${wlbh}${obj.name}` };
          }
          break;
        }
        case "bgfy_fymc": {
          if (keyword) {
            otherWhere += ` and name like '%${keyword}%'`;
          }
          arr = open
            .select()
            .from("fyjh")
            .sql(
              `select * from fyjh where is_deleted=0 and xmxx='${xmid}' and cbys in ('6401050204','6401050205','6401050303','6401030202','S43PS00001','6401050201','6401050103','6401050305','6401050391','6401050301','6401050302')  ${otherWhere} limit 20`
            );
          for (let obj of arr) {
            obj.value = obj.name;
            obj.option = { text: obj.name };
          }
          break;
        }
        case "bgrg_xmzymc": {
          if (keyword) {
            otherWhere += ` and name like '%${keyword}%'`;
          }
          arr = open
            .select()
            .from("xmzy")
            .sql(
              `select * from xmzy where is_deleted=0 and xm='${xmid}' ${otherWhere} order by zyxh limit 20`
            );
          for (let obj of arr) {
            obj.value = obj.name;
            obj.option = { text: obj.name };
          }
          break;
        }
        case "bgrg_cpxmc": {
          if (keyword) {
            otherWhere += ` and name like '%${keyword}%'`;
          }
          arr = open
            .select()
            .from("xmcpx")
            .sql(
              `select * from xmcpx where is_deleted=0 and xm='${xmid}' ${otherWhere} limit 20`
            );
          for (let obj of arr) {
            obj.value = obj.name;
            obj.option = { text: obj.name };
          }
          break;
        }
      }
      load(arr);
    },
    searchSelect(item, i, name, header) {
      this.console.start("searchSelect");
      let user = this.getBaseObject();
      let wl2pzgl = this.bgcx.bgwl.copy.wl2pzgl;
      let type = name + "_" + header.field;
      this.console.log("searchSelect", item, type);
      let copy = this.bgcx[name].copy[header.field];
      this.copyFinished(copy, type);
      fus.copyObject(item, this.bgcx[name].data[i], copy);
      if (type == "bgwl_xmwl") {
        this.bgcx[name].data[i].bgjg = {
          type: "新增物料",
          bzjg: item.gccb,
          cglx: item.sblx,
          sj: item.biaozhunjiage,
        };
      } else if (type == "bgwl_wlmc") {
        this.bgcx[name].data[i].bgjg = {
          type: "配置管理",
          bzjg: item.gccb,
          cglx: item.prosblx,
          sj: item.biaozhunjiage,
          wlzcb: item.wlzcb,
          zcpzk: this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx],
        };
        let pzgl = { ...user, wlsx: "项目物料" };
        fus.copyObject(item, pzgl, wl2pzgl);
        this.bgcx[name].data[i].pzglData = pzgl;
      } else if (type == "bgrg_xmzymc") {
        let xmid = this.bgcx.detailId;
        let cpxs = fco
          .open()
          .select()
          .from("xmcpx")
          .sql(`select * from xmcpx where xm='${xmid}' and is_deleted=0`);
        if (cpxs.length == 1) {
          let cpxCopy = this.bgcx.bgrg.copy.cpxmc;
          this.copyFinished(cpxCopy, "bgrg_cpxmc");
          fus.copyObject(cpxs[0], this.bgcx[name].data[i], cpxCopy);
        }
      }
      this.calcBgjg();
      this.console.end("searchSelect");
    },
    showSearch(i, name, header) {
      let type = name + "_" + header.field;
      this.console.log("showSearch", i, type);
      this.bgcx[name].index = i;
      this.bgcx.select.header = this.bgcx[name].select[header.field].header;
      this.bgcx.select.type = type;
      this.bgcx.select.single = this.bgcx[name].select[header.field].single;
      this.bgcx.select.show = true;
      this.bgcx.select.title = this.bgcx[name].select[header.field].title;
    },
    loadSelect(option) {
      let type = this.bgcx.select.type;
      this.console.log("loadSelect.type", type);
      let xmid = this.bgcx.detailId;
      let werks = this.bgcx.xmxx.werks;
      let result = { list: [], total: 0 };
      let where = "";
      let keyword = option.keyword;
      let current = option.current || 1;
      let size = 200;
      let open = fco.open();
      switch (type) {
        case "bgwl_wlmc": {
          if (keyword) {
            where = ` and (p.name like '%${keyword}%' or p.wlbh like '%${keyword}%' or p.wlsx like '%${keyword}%')`;
          }
          let condition = `xmxx='${xmid}' and (spzt<>'审批中' or spzt is null)  and wlsx='项目物料' and p.is_deleted=0 and p.wlbh not like '9000000006%'  and  (p.wlzt!='已发货' or p.wlzt is null) `;
          result.list = open
            .select()
            .from("pzgl")
            .sql(
              `select p.*,w.STPRS_1 gccb,i.listprice as biaozhunjiage,ifnull(pro.wgplx,pro.sblx) as prosblx from pzgl p left join product pro on p.wlbh = pro.cpdm and pro.is_deleted = '0' and pro.cpdm !='9000000005' and pro.cpdm !='9000000006' left join  wlgc  w on w.wlmc= pro.id and w.is_deleted ='0' and w.werks=${werks} left join pricebookitem i on i.productid = pro.id where ${condition} ${where} limit ${
                (current - 1) * size
              },${current * size}`
            );
          result.total = open
            .select()
            .from("pzgl p")
            .where(`${condition} ${where}`)
            .count();
          break;
        }
        case "bgfy_fymc": {
          if (keyword) {
            where = ` and name like '%${keyword}%'`;
          }
          result.list = open
            .select()
            .from("fyjh")
            .sql(
              `select * from fyjh where xmxx='${xmid}' and cbys in ('6401050204','6401050205','6401050303','6401030202','S43PS00001','6401050201','6401050103','6401050305','6401050391','6401050301','6401050302') and is_deleted=0 ${where} limit ${
                (current - 1) * size
              },${current * size}`
            );
          result.total = open
            .select()
            .from("fyjh")
            .where(
              `xmxx='${xmid}' and is_deleted=0 and cbys in ('6401050204','6401050205','6401050303','6401030202','S43PS00001','6401050201','6401050103','6401050305','6401050391','6401050301','6401050302') ${where}`
            )
            .count();
          break;
        }
        case "bgrg_xmzymc": {
          if (keyword) {
            where = ` and name like '%${keyword}%'`;
          }
          result.list = open
            .select()
            .from("xmzy")
            .sql(
              `select * from xmzy where xm='${xmid}' and is_deleted=0 ${where} order by zyxh limit ${
                (current - 1) * size
              },${current * size}`
            );
          result.total = open
            .select()
            .from("xmzy")
            .where(`xmxx='${xmid}' and is_deleted=0 ${where}`)
            .count();
          break;
        }
        case "bgrg_cpxmc": {
          if (keyword) {
            where = ` and name like '%${keyword}%'`;
          }
          result.list = open
            .select()
            .from("xmcpx")
            .sql(
              `select * from xmcpx where xm='${xmid}' and is_deleted=0 ${where} limit ${
                (current - 1) * size
              },${current * size}`
            );
          result.total = open
            .select()
            .from("xmcpx")
            .where(`xmxx='${xmid}' and is_deleted=0 ${where}`)
            .count();
          break;
        }
        case "bgwl_xmwl": {
          if (keyword) {
            where = ` and (p.name like '%${keyword}%' or p.cpdm like '%${keyword}%' or p.normt like '%${keyword}%')`;
          }
          result.list = open
            .select()
            .from("product")
            .sql(
              `select p.*,w.STPRS_1 gccb,item.listprice as biaozhunjiage,ifnull(p.wgplx,p.sblx)  prosblx from product p left join wlgc w on w.wlmc = p.id left join pricebookitem item on item.productid = p.id where ` +
                `p.is_deleted=0 and ((p.sblx ='自产品' and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='')  and w.werks=${werks} ) or (p.sblx ='外购品' and p.wgplx ='外购品' and w.STPRS_1!=0 and w.werks=${werks} ) or (p.sblx ='外购品' and p.wgplx !='外购品' and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='') and w.werks=${werks}  ) or (p.gcsyfl = '1' and w.STPRS_1!=0 and w.werks=${werks} ) or (P.cpdm like 'D%') )  ${where} limit ${
                  (current - 1) * size
                },${current * size}`
            );

          // result.total=open.select().from("product").sql(`select count(p.id) from product p left join wlgc w on w.wlmc = p.id left join pricebookitem item on item.productid = p.id where p.is_deleted=0 and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='') and  w.werks=${werks} ${where}`);
          break;
        }
      }
      return result;
    },
    setSelect(items, obj) {
      this.console.start("setSelect");
      let type = this.bgcx.select.type;
      let types = type.split("_");
      let name = types[0];
      let field = types[1];
      let num = items.length;
      let single = this.bgcx.select.single;
      let user = this.getBaseObject();
      let xmid = this.bgcx.detailId;
      if (num == 0) {
        this.warnMsg(this.bgcx[name].select[field].error);
        obj.close = false;
      } else {
        let i = this.bgcx[name].index;
        let total = this.bgcx[name].data.length;
        let copy = this.bgcx[name].copy[field];
        let wl2pzgl = this.bgcx.bgwl.copy.wl2pzgl;
        this.copyFinished(copy, type);
        this.console.log("setSelect", type, single, i, total);
        let cpxs = [];
        if (type == "bgrg_xmzymc") {
          cpxs = fco
            .open()
            .select()
            .from("xmcpx")
            .sql(`select * from xmcpx where xm='${xmid}' and is_deleted=0`);
        }
        let cpxCopy = this.bgcx.bgrg.copy.cpxmc;
        this.copyFinished(cpxCopy, "bgrg_cpxmc");
        if (single) {
          fus.copyObject(items[0], this.bgcx[name].data[i], copy);
        } else {
          let j = 0;
          for (; i < total; i++) {
            let item = items[j];
            if (item) {
              fus.copyObject(item, this.bgcx[name].data[i], copy);
              if (type == "bgwl_xmwl") {
                let pzgl = { ...user, wlsx: "项目物料" };
                fus.copyObject(item, pzgl, wl2pzgl);
                this.bgcx[name].data[i].pzglData = pzgl;
                this.bgcx[name].data[i].bgjg = {
                  type: "新增物料",
                  bzjg: item.gccb,
                  cglx: item.prosblx,
                  sj: item.biaozhunjiage,
                };
              } else if (type == "bgwl_wlmc") {
                this.bgcx[name].data[i].bgjg = {
                  type: "配置管理",
                  bzjg: item.gccb,
                  cglx: item.prosblx,
                  sj: item.biaozhunjiage,
                  wlzcb: item.wlzcb,
                  zcpzk: this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx],
                };
              } else if (type == "bgrg_xmzymc") {
                if (cpxs.length == 1) {
                  fus.copyObject(cpxs[0], this.bgcx[name].data[i], cpxCopy);
                }
              }
              j++;
            } else {
              break;
            }
          }
          let more = items.slice(j);
          if (more.length > 0) {
            this.addBgmx(name, num - 1, (data, index) => {
              let src = more[index];
              fus.copyObject(src, data, copy);
              data.isPzgl = type == "bgwl_xmwl";
              if (data.isPzgl) {
                let pzgl = { ...user, wlsx: "项目物料" };
                fus.copyObject(src, pzgl, wl2pzgl);
                data.pzglData = pzgl;
                data.bgjg = {
                  type: "新增物料",
                  bzjg: pzgl.bzjg,
                  cglx: pzgl.cglx,
                };
              } else if (type == "bgwl_wlmc") {
                data.bgjg = {
                  type: "配置管理",
                  bzjg: src.gccb,
                  cglx: src.prosblx,
                  sj: src.biaozhunjiage,
                  wlzcb: src.wlzcb,
                };
              } else if (type == "bgrg_xmzymc") {
                if (cpxs.length == 1) {
                  fus.copyObject(cpxs[0], data, cpxCopy);
                }
              }
            });
          }
        }
        obj.close = true;
      }
      this.calcBgjg();
      this.console.end("setSelect");
    },
    closeSelect(val) {
      this.bgcx.select.show = val;
      let type = this.bgcx.select.type;
      if (type == "bgwl_xmwl") {
        //项目物料取消选择删除空行
        let i = this.bgcx.bgwl.data.length;
        let last = this.bgcx.bgwl.data[i - 1];
        if (last.wlmc == "") {
          this.bgcx.bgwl.data.pop();
        }
      }
    },
    dataInput(item, name, header) {
      let type = name + "_" + header.field;
      console.log("dataInput", type, item);
      if(type=="bgwl_bgsl")
      {
        let open = fco.open();
        let wl2pzgl=this.bgcx.bgwl.copy.wl2pzgl;
        let xmwlid=item.id;//获取行id 
        let werks=this.bgcx.xmxx.werks;
        let xmid=this.bgcx.xmid;
        let user=this.getBaseObject();
        let srsql=`select w.STPRS_1 bzjg ,xmwl.id,
            i.listprice  as sj ,
            p.wlzcb as wlzcb,
            ifnull(pro.wgplx,pro.sblx) as cglx
            from xmwl  
            inner join pzgl  p on p.id=xmwl.pzgl 
            left join product pro on p.wlbh = pro.cpdm and pro.is_deleted = '0' and pro.cpdm !='9000000005' and pro.cpdm !='9000000006' 
            left join  wlgc  w on w.wlmc= pro.id and w.is_deleted ='0' and w.werks='${werks}'
            left join pricebookitem i on i.productid = pro.id 
            where xmwl.is_deleted=0  and xmwl.id='${xmwlid}'`;
            open.select().from("xmwl").sql(srsql);

            let wlitem=fco.getOne();
            //查询产品线折扣
            let xmcpxList =open.select().from("xmcpx").sql(`select name,if(zcpzk=0,60, zcpzk ) zcpzk ,htbh from xmcpx where xm = '${xmid}'`);
                if(xmcpxList.length>0){
                        for(let item of xmcpxList){
                            let  htbhcpx = item.htbh+"-"+item.name;
                            this.$set(this.bgcx.xmcpxzcpzk.data, htbhcpx, item.zcpzk);
                        }
                    }
            item.bgjg={type:"配置管理",bzjg:wlitem.bzjg,cglx:wlitem.cglx,sj:wlitem.sj,wlzcb:wlitem.wlzcb,zcpzk:this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx]};
            let pzgl={...user,wlsx:"项目物料"};
            fus.copyObject(item,pzgl,wl2pzgl);
            item.pzglData=pzgl;
      }

      switch (type) {
        case "bgwl_bgsl": {
          let str = item.bgsl + "";
          let arr = ["."];
          for (let a of arr) {
            if (str.indexOf(a) > -1) {
              item.bgsl = 0;
            }
          }
          item.bghsl = item.sl * 1 + item.bgsl * 1;
          break;
        }
        case "bgfy_bged": {
          item.bghfy = item.bgqje * 1 + item.bged * 1;
          break;
        }
        case "bgrg_bggzbl": {
          let bg = { max: 0, min: -item.sygzbl };
          if (item.bggzbl > bg.max) {
            item.bggzbl = bg.max;
          }
          if (item.bggzbl < bg.min) {
            item.bggzbl = bg.min;
          }
          item.bghsybl = item.bggzbl * 1 + item.sygzbl * 1;
          break;
        }
      }
      this.calcBgjg();
    },
   
    copyFinished(copy, type) {
      this.console.log("copyFinished", type);
      let xmid = this.bgcx.detailId;
      switch (type) {
        case "bgrg_xmzymc":
        case "bgrg_cpxmc": {
          copy.copied = (item) => {
            if (item.cpx != "" && item.zymc != "") {
              fco
                .open()
                .select()
                .from("rztbhz")
                .sql(
                  `select * from rztbhz where xmbh = '${xmid}' and zymc = '${item.zymc}' and cpx = '${item.cpx}' and is_deleted = '0' order by createdate desc limit 1`
                );
              let hz = fco.getOne();
              if (hz) {
                item.sygzbl = hz.sygzlbl;
              } else {
                item.sygzbl = 100;
              }
              item.bghsybl = item.sygzbl * 1 + item.bggzbl * 1;
            }
          };
          break;
        }
        case "bgfy_fymc": {
          copy.copied = (item) => {
            item.bghfy = item.bgqje * 1 + item.bged * 1;
          };
          break;
        }
        case "bgwl_wlmc": {
          copy.copied = (item) => {
            item.bghsl = item.sl * 1 + item.bgsl * 1;
          };
          break;
        }
        case "bgwl_xmwl": {
          copy.copied = (item) => {
            item.sl = 0;
            item.bghsl = item.sl * 1 + item.bgsl * 1;
            item.wlsx = "项目物料";
          };
          break;
        }
      }
    },
    doCancel() {
      fus.closeDialog("修改变更申请");
    },
    reset() {
      if (fus.isLocal()) {
        this.wzfy.base.data = [{ ...this.wzfy.base.empty }];
        this.wzfy.fywl.data = [{ ...this.wzfy.fywl.empty }];
        this.loadBaseData();
      }
    },
    showBtn(name) {
      return name == "bgwl";
    },
    fb2bgwl(fb) {
      this.console.start("fb2bgwl");
      let bgwl = {
        pzglData: fb,
        isPzgl: true,
        bgjg: { type: "分包", je: fb.fbjg },
      };
      fus.copyObject(fb, bgwl, {
        fields: [
          "name@wlmc",
          "sl",
          "bgsl",
          "bghsl",
          "fbjg",
          "fbsm",
          "cgz@cgzz",
          "zxsj",
          "cbys",
          "wlz",
          "slv",
          "wlsx",
        ],
      });
      this.bgcx.bgwl.data.push(bgwl);
      this.console.end("fb2bgwl");
    },
    createFb() {
      let user = this.getBaseObject();
      let fb = {
        ...this.bgcx.fb.data,
        ...user,
        xmxx: this.bgcx.detailId,
        wlsx: "分包",
      };
      let items = this.bgcx.fb.items;
      let length = this.bgcx.fb.length;
      for (let n = 1; n <= length; n++) {
        let item = items["f" + n];
        if (item.required) {
          if (fb[item.field] == "") {
            this.warnMsg(item.label + "为必填项！");
            return false;
          }
        }
      }
      this.bgcx.fb.show = false;
      this.fb2bgwl(fb);
      this.calcBgjg();
    },
    savePzgl() {
      this.console.start("savePzgl");
      let items = this.bgcx.bgwl.data;
      let list = [];
      for (let item of items) {
        if (item.pzglData) {
          item.pzglData.spzt = "审批中";
          item.pzglData.CCObjectAPI = "pzgl";
          item.pzglData.htbh = item.htbh;
          item.pzglData.cpx = item.cpx;
          item.pzglData.wlzcb = item.wlzcb;
          item.pzglData.wlsycb = item.wlzcb;
          // item.pzglData.bgsl=item.pzglData.jhjhsj;
          list.push(item.pzglData);
        }
      }
      // if(list.length==0){
      //     throw "配置管理没有数据";
      // }
      if (list.length > 0) {
        let flag = fco.open().update("pzgl").values(list).execute();
        let result = { result: flag };
        this.console.log("savePzgl.pzgl", list);
        if (result.result) {
          let i = 0;
          for (let item of items) {
            if (item.isPzgl) {
              item.pzgl = list[i++].id;
            }
          }
          this.console.log("savePzgl.bgwl", items);
        }
        this.console.end("savePzgl");
      }
    },
    validate() {
      let that = this;
      return {
        base() {
          let items = that.bgcx.base.items;
          let data = that.bgcx.base.data;
          let length = that.bgcx.base.length;
          that.console.log("validate.base", JSON.stringify(data));
          for (let n = 1; n <= length; n++) {
            let item = items["f" + n];
            let val = data[item.field];
            if (item.required) {
              if (val == "") {
                that.warnMsg(item.placeholder);
                that.bgcx.tab = "base";
                return false;
              }
            }
          }
          return true;
        },
        bgmx(mx) {
          let test = () => {
            return "";
          };
          let items = that.bgcx[mx].header;
          let data = that.bgcx[mx].data;
          that.console.log("validate." + mx, JSON.stringify(data));
          let title = that.bgcx[mx].label;
          let actions = {
            input: "输入",
            number: "输入",
            select: "选择",
            search: "选择",
            date: "选择",
            file: "选择",
          };
          for (let item of items) {
            let field = item.field;
            let label = item.label;
            let type = item.type || "input";
            let required = item.required;
            let validate = item.validate || test;
            for (let obj of data) {
              let val = obj[field];
              if (required) {
                if (val == undefined || val == "") {
                  that.warnMsg(`请${actions[type]}${title}的${label}`);
                  that.bgcx.tab = mx;
                  return false;
                }
              }
              let err = validate(val, obj);
              if (err != "") {
                that.warnMsg(err);
                that.bgcx.tab = mx;
                return false;
              }
            }
          }
          return true;
        },
      };
    },
    showImp() {
      let excel = this.bgcx.bgwl.excel;
      excel.show = true;
      excel.errors = [];
      excel.data.list = [];
      excel.data.percent.value = 0;
      excel.data.percent.text = "正在准备导入";
    },
    readExcel(file) {
      let excel = this.bgcx.bgwl.excel;
      excel.errors = [];
      let headers = excel.headers;
      let data = excel.data;
      let werks = this.bgcx.xmxx.werks;
      let xmid = this.bgcx.xmxx.xmbh;
      let query = fco.open2.query;
      let validate = () => {
        data.percent.value = 95;
        data.percent.text = "正在验证数据...";
        query.reset();
        for (let i = 0; i < data.list.length; i++) {
          let item = data.list[i];
          // if(!item.wlmc){
          //     excel.errors.push(`第${i+2}行【物料名称】不能为空。`);
          // }
          if (!item.wlbm) {
            excel.errors.push(`第${i + 2}行【物料编码】不能为空。`);
          }
          if (item.pzgl) {
            let tj = `xmxx='${xmid}' and (spzt<>'审批中' or spzt is null) and is_deleted=0 and id='${item.pzgl}'`;
            query
              .sql(`select * from pzgl where ${tj}`)
              .table("pzgl")
              .key("pzgl" + i);
          } else {
            // if(item.wlmc&&item.wlbm){
            if (item.wlbm) {
              // query.sql("select count(*) as total from product where is_deleted=0 "+
              //     `and werks=${werks} and name='${item.wlmc}' and cpdm='${item.wlbm}'`)
              //     .table("product").key("cp"+i);
              query
                .sql(
                  "select p.*,w.STPRS_1 gccb,item.listprice as biaozhunjiage,ifnull(p.wgplx,p.sblx)  as prosblx from product p left join wlgc w on w.wlmc = p.id left join pricebookitem item on item.productid = p.id " +
                    `where p.is_deleted=0 and ((p.sblx ='自产品' and item.listprice!=0 and (p.syxhbm is null or p.syxhbm='') and w.werks=${werks}) or ` +
                    `(p.sblx ='外购品' and p.wgplx ='外购品'  and w.STPRS_1!=0 and w.werks=${werks}) or (p.sblx ='外购品' and p.wgplx !='外购品' and item.listprice!=0 and` +
                    `(p.syxhbm is null or p.syxhbm='') and w.werks=${werks}) or (p.gcsyfl = '1'  and w.STPRS_1!=0 and w.werks=${werks} )  or (P.cpdm like 'D%') )  and cpdm='${item.wlbm}'`
                )
                .table("product")
                .key("cp" + i);
            }
          }
        }
        query.execute();
        for (let i = 0; i < data.list.length; i++) {
          let item = data.list[i];

          // this.$set(item, bgjg, {type:"配置管理",bzjg:item.gccb,cglx:item.prosblx,sj:item.biaozhunjiage,wlzcb:item.wlzcb,zcpzk:this.bgcx.xmcpxzcpzk.data[item.htbh + "-" + item.cpx]});
          // if(query.result["cp"+i]&&query.result["cp"+i].one.total==0){
          //     excel.errors.push(`第${i+2}行物料不存在。`);
          // }
          if (
            query.result["cp" + i] &&
            (query.result["cp" + i].one.id == "" ||
              query.result["cp" + i].one.id == undefined ||
              query.result["cp" + i].one.id == null)
          ) {
            excel.errors.push(`第${i + 2}行物料不存在。`);
          }
          let pzgl = query.result["pzgl" + i];
          if (pzgl) {
            this.$set(item, "bgjg", {
              type: "配置管理",
              bzjg: item.gccb,
              cglx: item.prosblx,
              sj: item.biaozhunjiage,
            });
            if (pzgl.list.length == 0) {
              excel.errors.push(`第${i + 2}行配置管理与当前项目不匹配。`);
            } else {
              let wl1 = item.wlmc + item.wlbm;
              let wl2 = pzgl.one.name + pzgl.one.wlbh;
              if (wl1 != wl2) {
                excel.errors.push(`第${i + 2}行物料信息与配置管理ID不匹配。`);
              }
            }
          } else {
            item.sl = 0;
            item.wlsx = "项目物料";
            item.wlmc = query.result["cp" + i].one.name;
            this.$set(item, "isPzgl", true);
            this.$set(item, "bgjg", {
              type: "新增物料",
              bzjg: query.result["cp" + i].one.gccb,
              cglx: query.result["cp" + i].one.prosblx,
              sj: query.result["cp" + i].one.biaozhunjiage,
            });
            this.$set(item, "pzglData", {
              wlsx: "项目物料",
              name: query.result["cp" + i].one.name,
              cglx: query.result["cp" + i].one.prosblx,
              wlbh: query.result["cp" + i].one.cpdm,
              dw: query.result["cp" + i].one.vrkme,
              jhjhsj: query.result["cp" + i].one.cgzq,
              gg: query.result["cp" + i].one.groes,
              shsj: query.result["cp" + i].one.webaz,
            });
          }
        }
      };
      let end = () => {
        if (excel.errors.length == 0) {
          data.percent.value = 100;
          data.percent.text = "数据验证通过";
          for (let obj of data.list) {
            obj.bghsl = obj.sl * 1 + obj.bgsl * 1;
          }
        } else {
          data.percent.value = 99;
          data.percent.text = "数据验证不通过，请修改后再导入";
        }
      };
      let warn = (msg) => {
        excel.errors.push(msg);
      };
      fus
        .excelToJson(file)
        .headers(headers)
        .data(data)
        .execute([validate, end], warn);
    },
    downTemp() {
      let xmid = this.bgcx.xmxx.xmbh;
      let query = fco.open2.query;
      let columns = this.bgcx.bgwl.copy.wlmc.fields.join();
      columns = columns.replaceAll("@", " as ");
      query
        .sql(
          `select ${columns} from pzgl where xmxx='${xmid}' and (spzt<>'审批中' or spzt is null) and is_deleted=0 and wlsx='项目物料' `
        )
        .table("pzgl")
        .key("pzgl")
        .reset();
      query.execute();

      // list=[];
      let data = [];
      let headers = this.bgcx.bgwl.excel.headers;
      let obj = {};
      for (let head of headers) {
        // obj[head.label] = item[head.field];
        obj[head.label] = "";
      }
      data.push(obj);
      let sheets = [
        {
          name: "变更物料模板",
          data: data,
        },
      ];
      fus.excel("变更物料模板").sheets(sheets).exp();
    },
    impBgwl() {
      let excel = this.bgcx.bgwl.excel;
      if (excel.errors.length > 0) {
        this.warnMsg("导入数据有错误！");
      } else {
        let list = excel.data.list;
        if (list.length == 0) {
          this.warnMsg("未导入任何数据");
        } else {
          // this.bgcx.bgwl.data=this.bgcx.bgwl.data.concat(list);
          this.bgcx.bgwl.data = list;
          excel.show = false;
        }
      }
    },
    calcBgjg() {
      let price = { value: 0 };
      let bgwl = this.bgcx.bgwl.data;
      for (let wl of bgwl) {
        if (wl.bgjg) {
          // calcBgwl(wl.bgjg,price);
          // console.log("calcBgjg.bgwl",wl.bgjg,price);
          console.log(
            "calcBgjg.calcBgwl",
            JSON.stringify(wl.bgjg),
            price.value
          );
          
          let cglx = wl.bgjg.cglx || "外购品";
          if (cglx != "外购品") {
            cglx = "自产品";
          }

          let bgsl = wl.bgsl;
          let wlbm9005 = wl.wlbm;
          let sj = wl.bgjg.sj || 0;
          //   let cpxzpczk=wl.bgjg.zcpzk||60;
          let cpxzcpzk =
            this.bgcx.xmcpxzcpzk.data[wl.htbh + "-" + wl.cpx] || 60;
            if (cglx) {
              let bzjg = wl.bgjg.bzjg || 0;
              let wlzcb = wl.bgjg.wlzcb || 0;
              if (cglx == "自产品") {
                //判断采购类型（cglx）,自制生产：标准价*60%
                if (sj == 0) {
                  sj = wl.bgjg.bzjg || 0;
                }

                price.value += (sj * cpxzcpzk * bgsl) / 100;
              } else if (cglx == "外购品" && wlbm9005 != "9000000005") {
                //外部采购：取标准价
                price.value += bzjg * bgsl;
              } else if (wlbm9005 == "9000000005") {
                //外部采购：取标准价
                price.value += wlzcb * bgsl;
              }
            }
          
        }
      }
      let bgfy = this.bgcx.bgfy.data;
      for (let fy of bgfy) {
        price.value += fy.bged * 1;
        this.console.log("calcBgjg.bgfy", price);
      }
      let calcBgrg = (rg, price) => {
        let zyzb = (rg.zyzb || 0) * 1;
        let cpxcb = (rg.cpxyjzcb || 0) * 1;
        let bgbl = rg.bggzbl * 1;
        price.value += (zyzb * cpxcb * bgbl) / 100 / 100;
        console.log("calcBgjg.bgrg", `${zyzb}*${cpxcb}*${bgbl}`, price);
      };
      let bgrg = this.bgcx.bgrg.data;
      for (let rg of bgrg) {
        calcBgrg(rg, price);
      }
      let value = "成本不变";
      if (price.value < 0) {
        value = "成本降低";
      } else if (price.value > 0) {
        value = "成本增加";
      }
       console.log("calcBgjg.bgjg", price.value, value);
      this.bgcx.bgjg = value;
    },

    doUpdate() {
      this.console.warn("doUpdate");
      let fcs = this.changeFcs();
      let bgcx = this.bgcx.base.data;
      let detailId = fus.getDetailId();

      let res = fcs.update("bgcx", [bgcx]);
      fcs.cqlQuery(
        "bgcx",
        "update bgcx set bgyy='" +
          bgcx.bgyy +
          "',bgyysm='" +
          bgcx.bgyysm +
          "' where id='" +
          detailId +
          "'"
      );
      console.log("修改基本信息完成，res:" + res);
      //   if (!res.result) {
      //     this.errorMsg("变更查询基本信息提交失败：" + res.returnInfo);
      //     return false;
      //   }
//项目物料
      let bgwl = this.bgcx.bgwl.data;
      this.console.log("获取到的物料数据：" + bgwl);
      let updateswl = [];
      for (let wl of bgwl) {
        wl.sl = wl.bghsl;
        if (wl.id) {
          updateswl.push(wl);
        }
      }
      if (updateswl.length > 0) {
        res = fcs.update("xmwl", updateswl);
        if (!res.result) {
          this.errorMsg("物料修改失败：" + res.returnInfo);
          return false;
        }
      }
//项目人工
      let bgrg = this.bgcx.bgrg.data;
      let updatesrg = [];
      for (let rg of bgrg) {
        if (rg.id) {
          updatesrg.push(rg);
        }
      }
      if (updatesrg.length > 0) {
        res = fcs.update("xmrg", updatesrg);
        if (!res.result) {
          this.errorMsg("人工修改失败：" + res.returnInfo);
          return false;
        }
      }
//项目费用
      let bgfy = this.bgcx.bgfy.data;
      let updatesfy = [];
      for (let fy of bgfy) {
        if (fy.id) {
            updatesfy.push(fy);
        }
      }
      if (updatesfy.length > 0) {
        res = fcs.update("xmfy", updatesfy);
        if (!res.result) {
          this.errorMsg("费用修改失败：" + res.returnInfo);
          return false;
        }
      }

      this.successMsg("提交成功！");
      fus.refreshList();
      this.doCancel();
      this.reset();
    },
    saveBgcx() {
      //fco.beginTest();
      this.console.start("saveBgcx");
      //设置所有人
      let insert = this.getBaseObject();
      let xmxx = this.bgcx.xmxx;
      let setOwner = (list) => {
        for (let item of list) {
          for (let f in insert) {
            item[f] = insert[f];
          }
          fus.copyObject(xmxx, item, { fields: ["xmxx@xmbh", "xmmc"] });
        }
      };
      //保存变更查询
      let bgcx = this.bgcx.base.data;
      setOwner([bgcx]);
      bgcx.CCObjectAPI = "bgcx";
      let flag = fco.open().update("bgcx").value(bgcx).execute();
      let result = { result: flag };
      this.console.log("saveBgcx.base", bgcx);
      if (!result.result) {
        this.errorMsg("保存基本信息失败" + this.formatMsg(result.returnInfo));
        return false;
      }
      //保存变更人工
      let bgrg = this.bgcx.bgrg.data;
      this.console.log("saveBgcx.bgrg", bgrg.length);
      if (bgrg.length > 0) {
        setOwner(bgrg);
        for (let rg of bgrg) {
          rg.cb = bgcx.id;
          rg.CCObjectAPI = "xmrg";
        }
        result = { result: fco.open().update("xmrg").values(bgrg).execute() };
        this.console.log("saveBgcx.bgrg", bgrg);
        if (!result.result) {
          this.errorMsg("保存变更人工失败" + this.formatMsg(result.returnInfo));
          return false;
        }
      }
      //保存变更费用
      let bgfy = this.bgcx.bgfy.data;
      this.console.log("saveBgcx.bgfy", bgfy.length);
      if (bgfy.length > 0) {
        setOwner(bgfy);
        for (let fy of bgfy) {
          fy.cbbg = bgcx.id;
          fy.CCObjectAPI = "xmfy";
        }
        result = { result: fco.open().update("xmfy").values(bgfy).execute() };
        this.console.log("saveBgcx.bgfy", bgfy);
        if (!result.result) {
          this.errorMsg("保存变更费用失败" + this.formatMsg(result.returnInfo));
          return false;
        }
      }
      //保存变更物料
      let bgwl = this.bgcx.bgwl.data;
      this.console.log("saveBgcx.bgwl", bgwl.length);
      if (bgwl.length > 0) {
        setOwner(bgwl);
        for (let wl of bgwl) {
          wl.bgcx = bgcx.id;
          wl.CCObjectAPI = "xmwl";
        }
        this.savePzgl();
        result = { result: fco.open().update("xmwl").values(bgwl).execute() };
        this.console.log("saveBgcx.bgwl", bgwl);
        if (!result.result) {
          this.errorMsg("保存变更物料失败" + this.formatMsg(result.returnInfo));
          return false;
        } else {
          let spz = [];
          for (let item of bgwl) {
            if (item.pzgl) {
              spz.push({
                id: item.pzgl,
                spzt: "审批中",
                bgsl: item.bgsl,
                CCObjectAPI: "pzgl",
              });
            }
          }
          fco.open().update("pzgl").set().list(spz).execute(true);
        }
      }
      this.console.end("saveBgcx");
      //fco.endTest();
      return true;
    },
    doApproval() {
      this.isButtonDisabled = true;
      let flag = this.validate().base();
      if (!flag) {
        this.isButtonDisabled = false;
        return;
      }

      let checks = ["bgrg", "bgfy", "bgwl"];
      for (let item of checks) {
        flag = this.validate().bgmx(item);
        if (!flag) {
          this.isButtonDisabled = false;
          return;
        }
      }
      this.bgcx.loading = true;
      //fcs.beginTest();
      if (this.doUpdate()) {
        let id = this.bgcx.base.data.id;
        let flag = fco
          .callJava()
          .class("bgcxUtil")
          .method("submitBeforeMethod")
          .params()
          .string(id)
          .send();
        if (flag) {
          this.successMsg("提交审批成功！");
          this.doCancel();
          this.bgcx.loading = false;
          this.isButtonDisabled = false;
          fus.refreshList();
        } else {
          let err = (msg) => {
            this.errorMsg("提交审批失败" + this.formatMsg(msg));
          };
          fco.msg(err);
          this.bgcx.loading = false;
        }
      }
      fco.open().log().save();
    },

    cpxOptions(row) {
      console.log(row);
      let xmid = this.bgcx.detailId;
      let cpxList = fco
        .open()
        .select()
        .from("xmcpx")
        .sql(
          `select * from xmcpx where xm = '${xmid}' and htbh = '${row.htbh}' and is_deleted = 0`
        );
      let cpxOptions = [];
      for (let i in cpxList) {
        console.log(cpxList[i].name);
        cpxOptions.push(cpxList[i].name);
      }
      return cpxOptions;
    },
    formatMsg(msg) {
      let str = "";
      if (msg) {
        str = "：" + msg;
      }
      return str;
    },
    getBaseObject(type = "insert") {
      let userId = this.bgcx.userId;
      if (type == "update") {
        return { lastmodifybyid: userId };
      }
      return { ownerid: userId, createbyid: userId, lastmodifybyid: userId };
    },
    testLog() {
      let location = top.location;
      if (location.hostname == "localhost") {
        this.console = console;
        this.console.start = (m) => {
          this.console.warn("<=============start " + m);
        };
        this.console.end = (m) => {
          this.console.warn(m + " end=============>");
        };
        this.test.show = true;
      }
      window.fengerVue = this;
    },
    warnMsg(msg) {
      this.$message({
        message: msg,
        type: "warning",
        offset: 50,
      });
    },
    successMsg(msg) {
      this.$message({
        message: msg,
        type: "success",
        offset: 50,
      });
    },
    errorMsg(msg) {
      this.$message({
        message: msg,
        type: "error",
        offset: 50,
      });
    },
    //自定义方法结束
  },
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
.bgcx * {
  box-sizing: border-box;
}
.bgcx .dataBox {
  height: 360px;
}
.bgcx .btnsBox {
  text-align: right;
  padding-right: 1em;
}
.bgcx .mxBtns {
  padding: 1em;
}
.bgcx .addBtn {
  margin-left: 0px;
  color: #409eff;
  cursor: pointer;
}
.bgcx .center {
  text-align: center;
}
.bgcx .right {
  text-align: right;
}
.bgcx .star {
  color: red;
}
.bgcx .el-input__inner[type="number"] {
  padding-right: 0px;
}
.searchList {
  width: auto !important;
}
</style>
  