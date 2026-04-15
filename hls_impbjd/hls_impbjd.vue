<template>
  <div class="bjd" v-loading="loading.state" :element-loading-text="loading.text">
    <el-row>
      <el-col style="text-align: left;padding:0.5em 0;">
        <p>导入说明：</p>
        <p>1、点击下方下载模板。&nbsp;&nbsp; 2、在下载的excel中填写您要导入信息。&nbsp;&nbsp;
          3、点击选择报价文件，选择要导入的excel。&nbsp;&nbsp;4、点击保存。
        </p>
        <p style="color:red;">注意：如果您的office版本低于2019，修改excel数据后，请点击另存为xls/slsx格式的excel。</p>
      </el-col>
    </el-row>
    <el-row :gutter="40">
      <el-col :span="2">
        <el-button type="primary" :size="bjd.size.button" @click="downTemplate">1、下载模板
        </el-button>
      </el-col>
      <el-col :span="4">
        <el-upload ref="fexcel" :auto-upload="false" accept=".xls,.xlsx" :on-change="checkFile" :show-file-list="false"
          action="#" style="margin-bottom: 1em;">
          <el-button type="success" :size="bjd.size.button">2、选择报价单Excel文件
          </el-button>
        </el-upload>
      </el-col>
      <el-col :span="14">
        <el-link :underline="false" style="margin-right:1em;">{{ bjd.file.name }}</el-link>
        <el-button type="success" :size="bjd.size.button" :disabled="bjd.loading" @click="importData">{{
          bjd.prodesc[bjd.percent] }}
        </el-button>
        <el-button type="success" @click="exportbjd" :size="bjd.size.button">导出错误信息</el-button>
      </el-col>
      <!-- <el-col :span="2">
        <el-button size="mini" type="success" @click="exportbjd">导出错误信息</el-button>
      </el-col> -->
    </el-row>
    <el-row v-if="showProgress()">
      <el-col :span="12">
        <el-progress style="width:100%;" :percentage="bjd.percent"></el-progress>
      </el-col>
      <el-col>
        <el-link :underline="false" type="danger">{{ bjd.errMsg }}</el-link>
      </el-col>
    </el-row>
    <el-row style="padding-top:1em;">
      <el-col>
        <el-table :size="bjd.size.table" height="50vh" border stripe :data="currentPageData()" id="importbjd"
        >
          <template v-for="(field, index) in bjd.headers.page.orders">
            <el-table-column :key="index" :prop="field" :width="bjd.headers.page.header[field].width"
              :align="bjd.headers.page.header[field].align">
              <template slot="header">
                <el-link type="danger" :underline="false" v-if="bjd.headers.page.header[field].required">*
                </el-link>
                {{ bjd.headers.page.header[field].label }}
              </template>
              <template slot-scope="scope">
                <el-select v-if="isSelect(scope.row, field)" v-model="scope.row[field]" :size="bjd.size.input"
                  @change="dataChange(scope.row, field)">
                  <el-option v-for="(item, index) in bjd.cpx.options" :key="index" :label="item.label"
                    :value="item.value"></el-option>
                </el-select>
                <el-input v-else-if="isInput(scope.row, field)" :size="bjd.size.input" v-model="scope.row[field]"
                  :type="inputType(field)" @input="dataInput(field, scope.row);"></el-input>
                <div v-else style="white-space: nowrap;" :title="scope.row[field]">
                  {{ scope.row[field] }}
                </div>
                <div class="errMsg">{{ scope.row.error[field] }}</div>
              </template>
            </el-table-column>
          </template>
          <el-table-column width="200">
            <template slot="header">
              <span style="color:red;font-size:0.5em;">其他错误描述</span>
            </template>
            <template slot-scope="scope">
              <el-link type="danger" :underline="false">{{ scope.row.error.other }}</el-link>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
      <el-col>
        <el-pagination background layout="total, sizes, prev, pager, next" :total="bjd.list.length"
          :page-size="bjd.page.size" :pager-count="11" :page-sizes="bjd.page.sizes" :current-page.sync="bjd.page.current"
          @current-change="toNextPage" @size-change="pageSizeChange" style="margin-top: 1em;">
        </el-pagination>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import axios from "../../utils/http";
import XLSX from "xlsx";
import { fccopen as fco } from "../../utils/fccopen";
import { fengerUtils as fus } from "../../utils/fengerUtils";
import FileSaver from 'file-saver';
export default {
  name: "bjd",
  components: {},
  props: {
    elePropObj: {
      type: Object,
      default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022", dialogTitle: "报价单导入" }),
      // default: () => ({  username: "sandbox.dev@hollysys.com", password: "Admin2023!", dialogTitle: "报价单导入" }),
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
      loading: {
        state: false,
        text: "",
      },
      bjd: {
        loading: false,
        help: true,
        size: {
          input: "small",
          table: "small",
          button: "small"
        },
        detailId: "01120234D71AEC4Jj6ax",
        base: {},
        user: {},
        userId: "0052022C312B2C9XDI7v",
        //产品
        product: new Map(),
        //当前选择的文件
        file: { name: "" },
        //解析进度条
        progress: false,
        percent: 0,
        //进度描述
        prodesc: {
          "0": "3、保存",
          "1": "正在检查表头...",
          "10": "开始解析数据...",
          "30": "正在读取数据...",
          "50": "数据读取完成...",
          "70": "开始组装数据...",
          "90": "数据解析成功...",
          "100": "3、保存",
        },
        //表头对应字段名
        headers: {
          excel: {
            "ID": "mxid",
            "物料编码": "wlbm",
            "数量": "sl",
            "产品线": "mxcpx",
            "实际报价": "xsjg",
            "是否甲控": "sfjk",
            "是否备件": "sfbj",
          },
          page: {
            orders: ["xuhao", "cpname", "wlxh", "wlbm", "xsjg", "sl", "mxcpx", "dj", "cgzq", "hscgj", "wlsl", "zkbl", "wldx", "wldw", "sfjk", "sfbj",],
            header: {
              xuhao: {
                label: "序号",
                align: "center",
              },
              mxid: {
                label: "id",
              },
              mxgq: {
                label: "分期号",
              },
              cpname: {
                label: "物料描述",
                align: "left",
                width: 380,
              },
              wlxh: {
                label: "型号",
                align: "left",
                width: 150,
              },
              wlbm: {
                label: "物料编码",
                align: "left",
                required: true,
              },
              xsjg: {
                label: "实际报价",
                align: "left",
                required: false,
              },
              sl: {
                label: "数量",
                align: "left",
                required: true,
              },
              mxcpx: {
                label: "产品线",
                align: "left",
                width: 130,
                required: true,
              },
              dj: {
                label: "表价",
                align: "left",
              },
              cgzq: {
                label: "采购周期(天)",
                align: "center",
                width: 120,
              },
              hscgj: {
                label: "含税采购价",
                align: "left",
                width: 90,
              },
              wlsl: {
                label: "税率(%)",
                align: "left",
              },
              zkbl: {
                label: "折扣比例(%)",
                align: "left",
                width: 100,
              },
              wldx: {
                label: "规格",
                align: "left",
                width: 360,
              },
              wldw: {
                label: "单位",
                align: "left",
              },
              sfjk: {
                label: "是否甲控",
                align: "left",
              },
              sfbj: {
                label: "是否备件",
                align: "left",
              },
            },
          },
        },
        //读取到的数据
        list: [],
        page: {
          sizes: [10, 50, 100, 150, 200, 250],
          size: 50,
          current: 1,
        },
        cpx: {
          options: [],
          name2data: {},
          id2data: {},
        },
        //数据是否有错误
        dataError: false,
        //显示错误方式：false页面true文件
        showErrorType: true,
        //行错误信息，无的为空
        errors: [],
        errMsg: "",
        //是否补充合同
        sfbcht: false,
        sjlx:'',
      },
      //自定义data结束
      fullscreenLoading: false,
      componentInfo: {
        component: "impbjd-component",
        // 按钮
        compName: "报价单导入",
        icon: "#icon-anniu",
        sort: 1,
        bizType: "组件类型",
        compDesc: "报价单导入",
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
        dialogTitle: "报价单导入",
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
        axiosAddres: "http://localhost:8080/api/pc/1.0/scho`````````````````````````````````````````````ol/add",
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
    checkExcel(file) {
      this.myconsole().log("file", file.raw.type);
      let types = ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-excel"];
      let isExcel = false;
      for (let type of types) {
        if (type == file.raw.type) {
          isExcel = true;
          break;
        }
      }
      if (!isExcel) {
        return "选择的文件不是EXCEL！";
      }
      return null;
    },
    showProgress() {
      return this.bjd.percent > 0;
    },
    checkFile(file) {
      this.bjd.loading = true;
      this.bjd.file = file;
      this.bjd.percent = 1;
      let checkMsg = this.checkExcel(file);
      if (checkMsg != null) {
        this.warnMsg(checkMsg);
        return false;
      }
      this.bjd.percent = 10;
      let headers = this.bjd.headers.excel;
      this.myconsole().log("headers", headers);
      this.excelToJson(file).then(res => {
        if (res && res.length > 0) {
          let items = res[0].sheet;
          this.myconsole().log("excelToJson.items", items);
          let headerCells = items[0];
          for (let header in headerCells) {
            this.myconsole().log("excelToJson.header", header);
            if (!headers[header] && !headers[header] == "错误信息") {
              this.warnMsg(`模板中没有【${header}】列，请重新导出模板或重新选择文件`);
              return;
            }
          }
          this.bjd.percent = 70;
          let list = [];
          //查询报价单下的最大序号
          let wlxuhao = 0;
          let resdata = fco.callJava().class("QuotedetailUtil_new").method("queryMaxxh").params().string(this.bjd.detailId).send();
          if (resdata.result) {
            console.log(resdata.data);
            wlxuhao = resdata.data.wlxuhao;
          }
          for (let r = 0; r < items.length; r++) {
            let data = items[r];
            let item = { sffbwl: false };
            for (let title in headers) {
              item[headers[title]] = fus.toEmpty(data[title]);
              //item['old_' + headers[title]] = fus.toEmpty(data[title]);
            }
            wlxuhao = (parseInt(wlxuhao) + 10) + "";
            item["xuhao"] = wlxuhao;
            if (item.wlbm == "9000000005" || item.wlbm == '9000000006'  || item.wlbm == '1200551018' || item.wlbm == '1200551017') {
              item.sffbwl = true;
              item.wlsl = 13;
              // var wlid = this.uploadProduct(item.wlbm); 
              // if(wlid != "" && wlid != null && wlid != undefined && wlid != " "){
              //   item.cpname = wlid;
              // }
            }
            item.error = {};
            if (item.xsjg == "") {
              item.xsjg = 0;
            }
            list.push(item);
          }
          this.bjd.list = list;
          this.myconsole().log("excelToJson.list.before", JSON.stringify(list));
          //验证是否是当前报价单的明细
          this.validateIsChildren();
          //验证必填项
          this.validateRequired();
          //格式验证
          this.validateFormat();
          this.loadCpx();
          // if (item.wlbm != "9000000005" && item.wlbm != '9000000006') {
          //   this.loadProduct();
          // }
          this.loadProduct();
          this.bjd.percent = 90;
          this.myconsole().log("excelToJson.list.after", JSON.stringify(list));
          setTimeout(() => {
            this.bjd.percent = 100;
            this.bjd.loading = false;


          }, 1000);
        }
      });
      console.log(this.bjd);
    },
    validateIsChildren() {
      //验证是否是当前报价单的明细
      let list = this.bjd.list;
      let ids = [];
      for (let item of list) {
        if (item.mxid) {
          ids.push(item.mxid);
        }
      }
      let bjdId = this.bjd.detailId;
      let mxs = fco.open().select("id").from("quotedetail").where(`id in ('${ids.join("','")}') and bjd='${bjdId}'`).list();
      if (ids.length != mxs.length) {
        let arr = [];
        for (let mx of mxs) {
          arr.push(mx.id);
        }
        for (let mx of list) {
          if (mx.mxid) {
            if (arr.indexOf(mx.mxid) == -1) {
              mx.error.other = "ID为“" + mx.mxid + "”的报价单产品与当前报价单不匹配";
            }
          }
        }
      }
    },
    validateRequired() {
      //验证必填项
      let list = this.bjd.list;
      let headers = this.bjd.headers.page.header;
      for (let item of list) {
        for (let f in headers) {
          let header = headers[f];
          if (header.required) {
            let val = item[f];
            if (f == "xsjg" && val == 0) {
              continue;
            }
            if (!val || val == "") {
              item.error[f] = "此项必填";
              console.log("f==============");
              console.log(f);
              console.log("header==============");
              console.log(header);
              if (item.error.other == "" || item.error.other == null || item.error.other == undefined) {
                item.error.other = header.label + "此项必填;";
              } else {
                item.error.other = item.error.other + header.label + "此项必填;";
              }

            }
          }
        }
        // if (item.wlbm == "9000000005" || item.wlbm == '9000000006') {
        //   let wlbmErr = item.error.wlbm || "";
        //   item.error.wlbm = wlbmErr + ";9000000005和9000000006不允许导入";
        //   if (item.error.other == "" || item.error.other == null || item.error.other == undefined) {
        //     item.error.other = wlbmErr + ";9000000005和9000000006不允许导入;";
        //   } else {
        //     item.error.other = item.error.other + wlbmErr + ";9000000005和9000000006不允许导入;";
        //   }
        // }
        if (this.validateBj(item.wlbm) != "1" && item.wlbm != "9000000005" && item.wlbm != "9000000006") {
          console.log(item.wlbm + "%%%%%%%%%%%%%");
          let wlbmErr = item.error.wlbm || "";
          item.error.wlbm = wlbmErr + "物料表价为0，不允许导入";
          if (item.error.other == "" || item.error.other == null || item.error.other == undefined) {
            item.error.other = wlbmErr + ";物料表价为0，不允许导入;";
          } else {
            item.error.other = item.error.other + wlbmErr + ";物料表价为0，不允许导入;";
          }
        }
        if (this.validateKxsx(item.wlbm) != "1" && item.wlbm != "9000000005" && item.wlbm != "9000000006") {
          let wlbmErr = item.error.wlbm || "";
          item.error.wlbm = wlbmErr + ";物料为禁选物料，不允许导入";
          if (item.error.other == "" || item.error.other == null || item.error.other == undefined) {
            item.error.other = wlbmErr + ";物料为禁选物料，不允许导入;";
          } else {
            item.error.other = item.error.other + wlbmErr + ";物料为禁选物料，不允许导入;";
          }
        }
      }
    },
    validateFormat() {
      //格式验证
      let regExp = {
        sl: {
          exp: /^\d+$/,
          msg: "必须为整数",
        },
        xsjg: {
          exp: /^\d+.?\d*$/,
          msg: "必须为数字",
        },
      };
      if (this.bjd.sfbcht) {
        regExp.sl.exp = /^-?\d+$/;
        regExp.sl.msg = "必须为整数";
      } else {
        regExp.sl.exp = /^\d+.?\d*$/;
        regExp.sl.msg = "必须为正数";
      }
      let list = this.bjd.list;
      list.forEach(item => {
        for (let f in regExp) {
          if (item.error[f]) {
            continue;
          }
          let val = item[f];
          let reg = regExp[f];
          this.myconsole().log("validateFormat", reg.exp, val);
          if (!reg.exp.test(val)) {
            item.error[f] = reg.msg;
            if (item.error.other == "" || item.error.other == null || item.error.other == undefined) {
              item.error.other = item.header.label + reg.msg + ";";
            } else {
              item.error.other = item.error.other + item.header.label + reg.msg + ";";
            }
          }
        }
      });
    },
    excelToJson(file) {
      let that = this;
      return new Promise(function (resolve, reject) {
        const reader = new FileReader()
        reader.onload = function (e) {
          const data = e.target.result
          try {
            this.wb = XLSX.read(data, {
              type: 'binary',
              cellDates: true
            })
            that.bjd.percent = 30;
            const result = [];
            this.wb.SheetNames.forEach((sheetName) => {
              result.push({
                sheetName: sheetName,
                sheet: XLSX.utils.sheet_to_json(this.wb.Sheets[sheetName])
              })
            });
            that.bjd.percent = 50;
            let time = Math.ceil(Math.random() * 3) * 1000;
            that.myconsole().log("excelToJson.result", result);
            setTimeout(() => {
              resolve(result)
            }, time);
          } catch (e) {
            reject(e);
          }
        }
        reader.readAsBinaryString(file.raw)
      });
    },
    downTemplate() {
      let sf = { "true": "是", "false": "否" };
      let bjdId = this.bjd.detailId;
      let headers = this.bjd.headers.excel;
      let res = fco.callJava().class("QuotedetailUtil_new").method("exportQuotedetail").params().string(bjdId).send();
      if (res.result) {
        let list = [];
        for (let item of res.data) {
          item.sffbwl = sf[item.sffbwl];
          let obj = {};
          for (let f in headers) {
            obj[f] = item[headers[f]];
          }
          list.push(obj);
        }
        let empty = {};
        for (let f in headers) {
          empty[f] = "";
        }
        list.push(empty);
        let sheets = [
          {
            name: "报价单明细",
            data: list,
          }
          ,
          {
            name: "模板示例",
            data: [
              ["", "ID", "物料编码", "数量", "产品线", "实际报价", "是否甲控", "是否备件"],
              ["说明及填写要求", "此列勿处理", "填写实际物料编码", "", "根据报价单下实际产品线名称填写", "产品类报价单填写实际报价", "是/否", "是/否"],
              ["数据样例", "", "0000000001", "3", "分期1-电气仪表(PA)", "0", "否", "否"],
              ["", "", "", "", "分期1-DCS(PA)", "", "", ""],
              ["", "", "", "", "分期1-OCS(PA)", "", "", ""],
              ["", "", "", "", "分期1-DEH-电控/ETS(PA)", "", "", ""],
              ["", "", "", "", "分期1-DEH-液压/TSI(PA)", "", "", ""],
              ["", "", "", "", "分期1-SIS(PA)", "", "", ""],
              ["", "", "", "", "分期1-LKS(PA)", "", "", ""],
              ["", "", "", "", "分期1-CCS(PA)", "", "", ""],
              ["", "", "", "", "分期1-自产仪表(PA)", "", "", ""],
              ["", "", "", "", "分期1-自产阀门(PA)", "", "", ""],
              ["", "", "", "", "分期1-PLC(PA)", "", "", ""],
              ["", "", "", "", "分期1-锅炉优化(PA)", "", "", ""],
              ["", "", "", "", "分期1-APC(PA)", "", "", ""],
              ["", "", "", "", "分期1-OTS(PA)", "", "", ""],
              ["", "", "", "", "分期1-BATCH(PA)", "", "", ""],
              ["", "", "", "", "分期1-MOM(PA)", "", "", ""],
              ["", "", "", "", "分期1-iODS(PA)", "", "", ""],
              ["", "", "", "", "分期1-SCADA(PA)", "", "", ""],
              ["", "", "", "", "分期1-设备管理(PA)", "", "", ""],
              ["", "", "", "", "分期1-信息安全(PA)", "", "", ""],
              ["", "", "", "", "分期1-智能工厂集成(PA)", "", "", ""],
              ["", "", "", "", "分期1-智能工厂平台(PA)", "", "", ""],
              ["", "", "", "", "分期1-预测性维护(PA)", "", "", ""],
              ["", "", "", "", "分期1-工业AI(PA)", "", "", ""],
              ["", "", "", "", "分期1-AAS(PA)", "", "", ""],
              ["", "", "", "", "分期1-HiaISS(PA)", "", "", ""],
              ["", "", "", "", "分期1-RAC(PA)", "", "", ""],
              ["", "", "", "", "分期1-吴忠阀门(PA)", "", "", ""],
              ["", "", "", "", "分期1-自产安隔(PA)", "", "", ""],
            ]
          }
        ];
        fus.excel("报价单明细" + (new Date().getTime())).sheets(sheets).exp();
      }
    },
    currentPageData() {
      if (this.bjd.percent < 100) {
        return [];
      }
      let current = this.bjd.page.current;
      let size = this.bjd.page.size;
      let start = (current - 1) * size;
      let end = current * size;
      return this.bjd.list.slice(start, end);
    },
    toNextPage(current) {
      this.bjd.page.current = current;
    },
    pageSizeChange(size) {
      this.bjd.page.size = size;
    },
    isSelect(row, field) {
      if (field == "cpxmc" && !fus.notEmpty(row.old_cpxmc)) {
        return true;
      }
      return false;
    },
    isInput(row, field) {
      if (field == "sl1" || field == "xsjg1") {
        return true;
      }
      return false;
    },
    inputType(field) {
      if (field == "xsjg" || field == "sl" || field == "cgzq") {
        return "number";
      }
      return "text";
    },
    dataInput(field, row) {
      if (field == "sl") {
        if (row.sl < 0) {
          row.sl = 0;
        }
      } else if (field == "cgzq") {
        if (row.cgzq < 0) {
          row.cgzq = 0;
        }
      } else if (field == "xsjg") {
        if (row.xsjg < 0) {
          row.xsjg = 0;
        }
      }
    },
    importData() {
      let list = this.bjd.list;
      let length = list.length;
      if (length == 0) {
        let msg = "选择的excel表格文件没有数据！";
        if (this.bjd.file == null) {
          msg = "请选择excel表格文件！";
        }
        this.warnMsg(msg);
        return false;
      }
      this.bjd.dataError = false;
      this.myconsole().log("importData", list);
      if (this.validate()) {
        this.bjd.loading = true;
        this.loading.state = true;
        let bjdId = this.bjd.detailId;
        let paramdata = JSON.stringify(list);
        let res = fco.callJava().class("QuotedetailUtil_new").method("importQuotedetail").params()
          .string(paramdata, bjdId).send(true);
        res.then((res) => {
          this.myconsole().log("importData.res", res);
          if (res.result) {
            this.successMsg("导入成功！");
            window.setTimeout(() => {
              fus.closeDialog(this.elePropObj.dialogTitle);
              window.location.reload();
            }, 1500);
          } else {
            this.bjd.errMsg = "导入失败：" + res.returnInfo;
            this.errorMsg(this.bjd.errMsg);
            this.bjd.loading = false;
            this.loading.state = false;
          }
        });

        //this.bjd.loading = false;
      } else {
        this.warnMsg("检查数据有错误，请改正原excel数据后重新导入！");
      }
    },
    validate() {
      this.bjd.errors = [];
      let list = this.bjd.list;
      for (let data of list) {
        let error = data.error;
        for (let f in error) {
          this.bjd.errors.push(error[f]);
        }
      }
      this.myconsole().log("validate.errors", this.bjd.errors);
      return this.bjd.errors.length == 0;
    },
    randomError() {
      let length = this.bjd.list.length;
      this.bjd.errors = [];
      for (let i = 0; i < length; i++) {
        let n = Math.round(Math.random() * 20);
        let msg = ""
        if (n < 10) {
          msg = "错误描述" + n;
        }
        this.bjd.errors.push(msg);
      }
      this.myconsole().log("errors", this.bjd.errors);
    },
    downError() {
      let table = this.$refs.errbjd.outerHTML;
      fus.exportExcel({ table: table, sheetName: "报价单明细错误标注", type: 0 });
    },
    loadProduct() {
      let list = this.bjd.list;
      let cpdm = [];
      for (let bjd of list) {
        if (bjd.wlbm != "9000000005" && bjd.wlbm != "9000000006") {
          cpdm.push(bjd.wlbm);
        }
      }
      let jgscid = this.bjd.base.pricebook2id;
      let sql = ` and sctm.pricebookid='${jgscid}' and cp.cpdm in ('${cpdm.join("','")}')`;
      let items = [];
      let res = fco.callJava().class("QuotedetailUtil_new").method("queryProduct").params().string(sql,this.bjd.sjlx).send();
      if (res.result) {
        items = res.data;
      }
      this.myconsole().log("loadProduct", items);
      let chanpins = {};
      for (let item of items) {
        chanpins[item.cp_wlh] = item;
      }
      for (let bjd of list) {
        let productData = chanpins[bjd.wlbm];
        if (productData) {
          bjd.productData = productData;
          this.setData(bjd, productData);
        } else {
          if (bjd.wlbm == "9000000005" || bjd.wlbm == "9000000006") {
            continue;
          }
          bjd.error.wlbm = "未匹配到物料";
          if (bjd.error.other == "" || bjd.error.other == null || bjd.error.other == undefined) {
            bjd.error.other = "未匹配到物料编码;";
          } else {
            bjd.error.other = bjd.error.other + "未匹配到物料编码;";
          }
        }
      }
    },
    setData(bjd, cp) {
      bjd.cpname = cp.cp_wlms;
      bjd.wlbm = cp.cp_wlh;
      bjd.cpid = cp.cp_id;
      bjd.jgsctmdj = cp.cp_jmbjg;
      bjd.cgzq = cp.cp_cgzq;
      bjd.currency = cp.cp_currency;
      bjd.jgscid = cp.cp_jgscid;
      bjd.jgsctmid = cp.cp_sctmid;
      bjd.cglx = cp.cp_cglx;
      bjd.sblx = cp.cp_sblx;
      bjd.yxxx = cp.cp_yxxx;
      bjd.sscb = cp.cp_sscb;
      bjd.nhj = cp.cp_nhj;
      bjd.btj = cp.cp_btj;
      bjd.wlxh = cp.cp_xh;
      bjd.wldx = cp.cp_dx;
      bjd.wldw = cp.cp_dw;
      if (cp.cp_jmbjg != "" && cp.cp_jmbjg != "0") {
        bjd.dj = cp.cp_jmbjg;
        // bjd.hscgj = cp.cp_jmbjg;
        bjd.hscgj = "";
        bjd.zkbl = (bjd.xsjg / cp.cp_jmbjg).toFixed(2);
      } else {
        if (cp.cp_sblx === "外购" && cp.cp_yxxx != "优选") {//非优选外购可录入
          bjd.hscgj = "";
          bjd.zkbl = "0.00";
        } else {
          let cpx = this.bjd.cpx.id2data[bjd.mxcpxid];
          if (!cpx) {
            cpx = { rate: 13 };
          }
          let cpxsl = parseInt(cpx.rate) + 100;
          bjd.hscgj = (cp.cp_sscb * (cpxsl / 100)).toFixed(2)
          bjd.dj = (bjd.hscgj * 1.1).toFixed(2);
          bjd.zkbl = (bjd.xsjg / bjd.dj).toFixed(2);
          bjd.hscgj = "";
        }
      }
    },
    loadCpx() {
      let bjdId = this.bjd.detailId;
      let list = this.bjd.list;
      let items = fco.open().select().from("bjdcpxhh").where(`is_deleted=0 and bjd='${bjdId}'`).list();
      this.myconsole().log("loadCpx", items);
      let name2data = {};
      let id2data = {};
      this.bjd.cpx.options = [];
      for (let item of items) {
        name2data[item.name] = item;
        id2data[item.id] = item;
        this.bjd.cpx.options.push({ label: item.name, value: item.id });
      }
      this.bjd.cpx.name2data = name2data;
      this.bjd.cpx.id2data = id2data;
      for (let bjd of list) {
        let cpxData = name2data[bjd.mxcpx];
        if (cpxData) {
          bjd.cpxData = cpxData;
          bjd.mxcpxid = cpxData.id;
          bjd.mxgq = cpxData.gq;
        } else {
          bjd.error.mxcpx = "当前报价单产品线不存在";
          if (bjd.error.other == "" || bjd.error.other == null || bjd.error.other == undefined) {
            bjd.error.other = "当前报价单产品线不存在;";
          } else {
            bjd.error.other = bjd.error.other + "当前报价单产品线不存在;";
          }
        }
      }
    },
    calcHscgj(bjd) {
      let wl = bjd.productData;
      let cpx = bjd.cpxData;
      if (wl && cpx) {
        if (wl.beskz == "自制生产") {
          let slv = cpx.rate;
          let sscb = wl.sscb;
          bjd.hscgj = slv * sscb;
          this.myconsole().log("calcHscgj", "含税采购价：物料.实时成本*产品线.税率",
            `${sscb}*${slv}`, bjd.hscgj, bjd);
        }
      }
    },
    calcZkbl(bjd) {
      let jgsc = bjd.jgscData;
      if (jgsc) {
        let scjg = jgsc.jg;
        let sjbj = bjd.xsjg;
        let sl = bjd.sl;
        bjd.zkbl = (sjbj * sl) / (scjg * sl);
        this.myconsole().log("calcHscgj", "折扣比例：（实际报价*数量）/（价格手册单价*数量）",
          `(${sjbj}*${sl})/(${scjg}*${sl})`, bjd.zkbl, bjd);
      }
    },
    dataChange(bjd, field) {
      this.myconsole().log("dataChange", field, bjd[field]);
      if (field == "cpxmc") {
        let cpxData = this.bjd.cpx.name2data[bjd.cpxmc];
        bjd.cpx = cpxData.id;
        bjd.cpxData = cpxData;
        this.calcHscgj(bjd);
      }
    },
    hzCpx() {
      let bjdId = this.bjd.detailId;
      let list = this.bjd.list;
      let cpx = {};
      for (let bjd of list) {
        if (!cpx[bjd.cpxmc]) {
          cpx[bjd.cpxmc] = [];
        }
        cpx[bjd.cpxmc].push(bjd);
      }
      let bjdcpxs = [];
      for (let mc in cpx) {
        let bjds = cpx[mc];
        let bjdcpx = {
          CCObjectAPI: "bjdcpxhh",
          name: mc,
          cpx: mc,
          cpx1: mc,
          bjd: bjdId,
          zkds: 0,
          kzqsl: 0,
          jgs: 0,
          jxs: 0,
          cdgs: 0
        };
        for (let bjd of bjds) {
          let wl = bjd.productData;
          if (wl.sfzk == "是") {
            if (bjd.sfbj != "否") {
              bjdcpx.zkds += bjd.sl;
            }
            bjdcpx.kzqsl += bjd.sl;
          }
          if (wl.sfjg == "是") {
            bjdcpx.jgs += bjd.sl;
          }
          if (wl.ocsjx == "是") {
            bjdcpx.jxs += bjd.sl;
          }
          bjdcpx.cdgs += wl.iods;
        }
        bjdcpxs.push(bjdcpx);
      }
      this.open.insert(bjdcpxs);
    },
    createdInit() {
      fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
      let detailId = fus.getDetailId();
      if (detailId) {
        this.bjd.detailId = detailId;
        let quote = fco.open().select().from("quote").id(detailId);
        if (quote.zhuangtai == "审批中" || quote.zhuangtai == "审批通过") {
          this.loading.state = true;
          this.loading.text = `报价单${quote.zhuangtai}，不允许导入`;
        }
        this.bjd.base = quote;
        if (!quote.pricebook2id) {
          let book = fco.open().select("id").from("pricebook").where("1=1 limit 1").one();
          quote.pricebook2id = book.id;
        }
      }
      let userId = fus.getUserId();
      if (userId != "") {
        this.bjd.userId = userId;
      }
      this.myconsole().log("detailId", this.bjd.detailId, "userId", this.bjd.userId);
      fco.open().select().from("Opportunity")
        .sql(`select ifnull(opp.sfbcht,'false') as sfbcht,opp.sjlx from quote
                                                                            left join Opportunity as opp on quote.ywjhmc=opp.id where quote.id='${this.bjd.detailId}'`);
      let sj = fco.getOne();
      this.bjd.sfbcht = sj.sfbcht == "true";
      this.bjd.sjlx = sj.sjlx;
      this.bjd.headers.page.header.xsjg.required = sj.sjlx.indexOf("销售") > -1 || sj.sjlx.indexOf("产品") > -1;
      window.fengerVue = this;
    },

    exportbjd() {
      this.$confirm("确定要导出文件到Excel?", "导出提示", {
        //这里是加一个导出提示，根据个人喜好，可加可不加   
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "info",
      }).then(() => {
        setTimeout(() => {
          // let tables = document.getElementById('importbjd');   //这里是绑定元素，输入你要导出的table表格的id
          // console.log(tables);
          let tables = this.bjd.list;
          console.log(tables);

          // const columnsToExport = ['姓名', '年龄', '性别', '空列'];

          const filteredData = tables.map(item => {
            return {
              'ID': '', // 空列
              '物料编码': item.wlbm,
              '数量': item.sl,
              '产品线': item.mxcpx,
              '实际报价': item.xsjg,
              '是否甲控': item.sfjk,
              '是否备件': item.sfbj,
              '错误信息': item.error.other
            };
          });

          const worksheet = XLSX.utils.json_to_sheet(filteredData);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

          const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          try {
            FileSaver.saveAs(
              new Blob([excelBuffer], { type: "application/octet-stream" }), `错误信息.xlsx`   //这里是文件名
            );
          } catch (e) {
            if (typeof console !== "undefined") console.log(e, excelBuffer);
          }
          return excelBuffer;
        }, 1000)
      })
    },
    validateBj(wlbm) {
      let gjxx = {wlbm:wlbm+""};
      let result = fco.callJava().class("Xsxx").method("checkBj").params().map(gjxx).send();
        if (result.data) { //替换类名、方法名
          console.log(result.data);
          return result.data.isApprove;
        } else {
          this.$message.error(result.returnInfo);
        }
    },

    validateKxsx(wlbm) {
      let gjxx = {wlbm:wlbm+""};
      let result = fco.callJava().class("Xsxx").method("checkKxsx").params().map(gjxx).send();
      if (result.data) { //替换类名、方法名
        console.log(result.data);
        return result.data.isApprove;
      } else {
        this.$message.error(result.returnInfo);
      }
    },

    uploadProduct(wlbm) {
      let result = fco.callJava().class("Xsxx").method("uploadProduct").params().string(wlbm+"").send();
      if (result.data) { //替换类名、方法名
        console.log(result.data);
        return result.data.wlId;
      } else {
        this.$message.error(result.returnInfo);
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
    mountedInit() {
      console.warn("今天是", fus.dateFormat('yyyy年MM月dd日 HH时mm分ss秒', new Date()));
      console.warn("当前组件：hls_impbjd.vue", "v1");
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
    myconsole() {
      if (this.showLog) {
        return console;
      }
      return {
        log() {
        },
        warn() {
        },
        error() {
        },
      };
    }
    //自定义方法结束
  }
};
</script>
<style scoped>
.bjd {
  height: 100%;
  width: 100%;
  padding: 5px !important;
  margin: auto;
}

.bjd .bjd-error {
  border-collapse: collapse;
  border: 1px solid black;
  margin: 1em auto;
}

.bjd .bjd-error td {
  border-collapse: collapse;
  border: 1px solid black;
  padding: 5px;
}

.bjd .errMsg {
  color: red;
  font-size: 1em;
}

.el-input__inner[type="number"] {
  padding-right: 0px;
}

</style>
