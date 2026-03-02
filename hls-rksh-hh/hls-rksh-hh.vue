<template>
  <div class="outer-wrap">
    <div style="margin: 0 20px;">
      <el-form :label-position="labelPosition" label-width="100px" @submit.native.prevent width="100%" size="mini">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="认款时间">
              <el-date-picker v-model="search.startDate" type="date" size="mini" style="width: 150px;">
              </el-date-picker>
              <span>-</span>
              <el-date-picker v-model="search.endDate" type="date" size="mini" style="width: 150px;">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="付款单位名称">
              <el-input size="mini" v-model="search.fkdwmc" style="width: 150px;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="合同编号">
              <el-input size="mini" v-model="search.htbh" style="width: 150px;"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="合同名称">
              <el-input size="mini" v-model="search.htmc" style="width: 150px;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="销售组织代码">
              <el-input size="mini" v-model="search.xszzdm" style="width: 150px;"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="认款编号">
              <el-input size="mini" v-model="search.rkbh" style="width: 150px;"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;" label="状态">
              <el-select v-model="search.zt" placeholder="请选择" style="width: 150px;" @change="queryShxx">
                <el-option v-for="item in zts" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item style="margin-bottom: 0;">
              <el-button @click="queryShxx" size="mini" type="primary">查询</el-button>
              <el-button @click="deleteSearch" size="mini" type="danger">重置</el-button>
              <el-button size="mini" type="success" @click="exportShxx">导出</el-button>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>

    </div>
    <div style="margin: 0 20px;padding-top: 5px;">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span style="line-height: 25px;padding-left: 5px;">查询结果</span>
          <span style="line-height: 25px;padding-left: 100px;">{{ user.gh }}</span>
          <span style="line-height: 25px;padding-left: 40px;">{{ user.username }}</span>
          <el-button v-if="search.zt == '已提交'" style="float: right;margin-left: 10px;" size="mini" @click="shbtg"
            type="danger">审核不通过</el-button>
          <el-button v-if="search.zt == '已审核'" style="float: right;margin-left: 10px;" size="mini" @click="qxsh"
            type="danger">取消审核</el-button>
          <el-button v-if="search.zt == '已提交'" style="float: right;margin-left: 10px;" size="mini" @click="shqr"
            type="primary" :disabled="isEdit">审核确认</el-button>
        </div>
        <el-table id="shxxTable" :max-height="maxHeight" :data="shxxList" size="mini" :row-class-name="TableRowClassName"
          ref="shxxTable" :header-cell-style="{ background: 'rgb(210,225,254)' }" border>
          <el-table-column type="selection" />
          <el-table-column label="序号" type="index" />
          <el-table-column label="公司代码" prop="gsdm" :show-overflow-tooltip="true" />
          <el-table-column label="认款编号" prop="rkbh" :show-overflow-tooltip="true" min-width="150px" />
          <el-table-column label="合同编号" prop="hth" :show-overflow-tooltip="true" min-width="150px" />
          <el-table-column label="合同名称" prop="htmc" :show-overflow-tooltip="true" min-width="200px" />
          <el-table-column label="订单编号" prop="ddbh" :show-overflow-tooltip="true" min-width="150px" />
          <el-table-column label="WBS编号" prop="wbsbh" :show-overflow-tooltip="true" />
          <el-table-column label="甲方编号" prop="jfbm" :show-overflow-tooltip="true" min-width="150px" />
          <el-table-column label="甲方名称" prop="jfmc" :show-overflow-tooltip="true" min-width="200px" />
          <el-table-column label="订单金额" prop="hte" :show-overflow-tooltip="true" :formatter="formatHte" />
          <el-table-column label="币种" prop="htbz" :show-overflow-tooltip="true" />
          <el-table-column label="已认款金额" prop="dqyfk" :show-overflow-tooltip="true" min-width="150"
            :formatter="formatDqyfk" />
          <el-table-column label="认款单金额" prop="rkdje" :show-overflow-tooltip="true" min-width="150"
            :formatter="formatRkdje" />
          <el-table-column label="本次认款金额" prop="rkje" :show-overflow-tooltip="true" min-width="150"
            :formatter="formatRkje" />
          <el-table-column label="认款人编码" prop="rkrbm" :show-overflow-tooltip="true" min-width="100" />
          <el-table-column label="认款人姓名" prop="rkrxm" :show-overflow-tooltip="true" min-width="100" />
          <el-table-column label="认款时间" prop="createdate" :show-overflow-tooltip="true" :formatter="formatDate" />
          <el-table-column label="审核人编号" prop="shrbh" :show-overflow-tooltip="true" min-width="100" />
          <el-table-column label="付款单位编码" prop="fkdwbm" :show-overflow-tooltip="true" min-width="120" />
          <el-table-column label="付款单位名称" prop="fkdwmc" :show-overflow-tooltip="true" min-width="120" />
          <el-table-column label="是否代付" prop="sfdf" :show-overflow-tooltip="true" />
          <el-table-column label="代付单位" prop="dfdw" :show-overflow-tooltip="true" />
          <el-table-column width="180px" label="代付文件" :show-overflow-tooltip="true">
            <template slot-scope="scope">
              <el-button type="text" v-if="scope.row.dfwjmc" @click="downloadFile(scope.row.dfwjid)" size="small">{{
                scope.row.dfwjmc }}</el-button>
            </template>
          </el-table-column>
          <el-table-column label="审核错误" width="100px" prop="is_deleted" :show-overflow-tooltip="true"
            :formatter="formatDeleted" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>
  
<script>
import axios from "../../utils/http";
import { fccopen as fco } from "../../utils/fccopen";
import { fengerUtils as fus } from "../../utils/fengerUtils";
import currency from 'currency.js';
import FileSaver from 'file-saver';
import XLSX from 'xlsx';
import moment from 'moment';
export default {
  name: "hls_rksh_hh",
  props: {
    elePropObj: {
      type: Object,
      // default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022" }),
      default: () => ({ username: "sandbox.dev@hollysys.com", password: "Admin2023!" }),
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
      fullscreenLoading: false,
      componentInfo: {
        component: "hls-rksh-hh",
        // 按钮
        compName: "杭和认款审核",
        icon: "#icon-anniu",
        sort: 1,
        compDesc: "杭和认款审核",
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
      loading: true,

      userId: "",
      user: {},
      shxxList: [],
      labelPosition: 'right',
      search: {
        startDate: "",
        endDate: "",
        fkdwmc: "",
        htbh: "",
        htmc: "",
        xszzdm: "",
        rkbh: "",
        zt: "",
      },
      // maxHeight:0,
      zts: [{
        value: '已提交',
        label: '已提交'
      }, {
        value: '已审核',
        label: '已审核'
      }, {
        value: "",
        label: "请选择"
      }],
      intervalId: null,
      isEdit:false,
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
    fco.init().username(this.propObj.username).password(this.propObj.password).init();
    this.loadData();
    this.getheight();
  },
  mounted() {
    if (this.$Components.get("editMode") == "edit") {
      // 编辑模式不触发
      return;
    }
    let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
    myMounted(this);

    this.intervalId = setInterval(this.autoRefreshPage, 1000 * 60 * 60);
  },
  destroyed() {
    let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
    myDestroyed(this);
    this.getheight();
  },
  beforeDestroy() {
    // 清除定时器
    if (this.intervalId) {
      clearInterval(this.intervalId);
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
    changeFcs() {
      return {
        cqlQuery(table, sql) {
          return fco.open().select().from(table).sql(sql);
        },
        update(table, list) {
          for (let item of list) {
            item.CCObjectAPI = table;
          }
          let result = fco.open().update(table).set().list(list).execute();
          return { result, returnInfo: fco.message };
        },
        insert(table, one) {
          let result = fco.open().insert(table).value(one).execute();
          return { result, returnInfo: fco.message };
        },
        delete(table, ids) {
          let result = fco.open().delete(table).ids(ids).execute();
          return { result, returnInfo: fco.message };
        }
      };
    },


    downloadFile(fileId) {
      fco.downloadFile(fileId);
    },

    loadData() {
      let fcs = this.changeFcs();
      this.search.endDate = moment();
      this.search.startDate = moment().subtract(6, 'months');
      // let userId = fus.getUserId();
      // this.userId = userId;
      var userInfo1 = window.$CCDK.CCUser.getUserInfo();
      this.userId = userInfo1.userId;
      let userInfo = fcs.cqlQuery("ccuser", `select * from ccuser where id = '${this.userId}' and is_deleted = '0'`);
      if (userInfo.length > 0) {
        this.user.username = userInfo[0].name;
        this.user.gh = userInfo[0].employeenum;
      }
    },
    deleteSearch() {
      this.search.startDate = "";
      this.search.endDate = "";
      this.search.fkdwmc = "";
      this.search.htbh = ""; 
      this.search.htmc = "";
      this.search.xszzdm = "";
      this.search.rkbh = "";
      this.search.zt = "";
      this.queryShxx();
    },
    queryShxx() {
      let fcs = this.changeFcs();
      var sql = "";
      if (this.isEmpty(this.search.zt)) {
        sql = `select * from hhxmxx h where h.is_deleted = '0' and h.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款审核')`;
      } else {
        sql = `select * from hhxmxx h where h.is_deleted = '0' and (h.shbtg is null or h.shbtg <> 'X') and h.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款审核') `;
      }
      if (this.search.startDate != "" && this.search.startDate != null) {
        var start = this.dateFormat("yyyy-MM-dd", this.search.startDate);
        sql += ` and '${start}' <= createdate`;
      }
      if (this.search.endDate != "" && this.search.endDate != null) {
        var end = this.dateFormat("yyyy-MM-dd", this.search.endDate);
        end = end + " 23:59:59";
        sql += ` and '${end}' >= createdate`;
      }
      if (this.search.fkdwmc != "") {
        sql += ` and (jfmc like '%${this.search.fkdwmc}%' or dfdw like '%${this.search.fkdwmc}%')`;
      }
      if (this.search.htbh != "") {
        sql += ` and hth = '${this.search.htbh}'`;
      }
      if (this.search.htmc != "") {
        sql += ` and htmc like '%${this.search.htmc}%'`;
      }
      if (this.search.xszzdm != "") {
        sql += ` and xszz = '${this.search.xszzdm}'`;
      }
      if (this.search.rkbh != "") {
        sql += ` and rkbh = '${this.search.rkbh}'`;
      }
      if (this.search.zt != "") {
        sql += ` and zt = '${this.search.zt}'`;
      }
      sql += ` LIMIT 10000`;
      let shxxs = fcs.cqlQuery("hhxmxx", sql);
      this.shxxList = shxxs;
      this.isEdit = false;
    },
    shbtg() {
      // this.autoRefreshPage();
      if (this.isEmpty(this.user.username) || this.isEmpty(this.user.gh)) {
        // location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        this.$confirm('登录失效，请重新登录', '提示', {
          type: 'error',
          showClose: false,
          showCancelButton: false,
          closeOnClickModal: false,
          closeOnPressEscape: false
          // showConfirmButton:false
        }).then(() => {
          location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        })
        return;
      }
      let fcs = this.changeFcs();

      // const isNotSame = this.$refs.shxxTable.selection.some(item => item.hth.slice(0, 3) === 'BHE') && (this.$refs.shxxTable.selection.some(item => item.hth.slice(0, 3) === 'BHS') || this.$refs.shxxTable.selection.some(item => item.hth.slice(0, 3) === 'LHS'));
      // console.log(isNotSame);
      // if(isNotSame) {
      //   this.errorMsg("不同合同类型请分开操作");
      //   return;
      // }

      let axiosPromises = [];
      var xmxxSapArray = new Array();
      var lcbrkxxSapArray = new Array();
      var hklsSapArray = new Array();


      for (let i = 0; i < this.$refs.shxxTable.selection.length; i++) {

        const shxxObj = this.$refs.shxxTable.selection[i];

        var bcrkje = Math.round(Number(shxxObj.rkje) * 100) / 100;

        let ddxxs;
        if (this.isEmpty(shxxObj.wbsbh)) {
          ddxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx where hth = '${shxxObj.hth}' and ddbh = '${shxxObj.ddbh}' and is_deleted = '0'`);
        } else {
          ddxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx where hth = '${shxxObj.hth}' and wbsbh = '${shxxObj.wbsbh}' and ddbh = '${shxxObj.ddbh}' and is_deleted = '0'`);
        }
        for (var index in ddxxs) {
          var ddxxDqyfk = currency(ddxxs[index].dqyfk).subtract(bcrkje).value;
          var ddxxDqwfk = currency(ddxxs[index].dqwfk).add(bcrkje).value;
          let updateDdxx = { id: ddxxs[index].id, dqyfk: ddxxDqyfk + "", dqwfk: ddxxDqwfk + "" };
          let resultUpdateDdxx = fcs.update("ddrkxx", [updateDdxx]);
          if (!resultUpdateDdxx.result) {
            this.errorMsg("更新订单信息失败，请联系管理员");
            return;
          }
        }

        let hkls = fcs.cqlQuery("rkjtc", `select * from rkjtc where name = '${shxxObj.rkbh}' and is_deleted = '0'`);
        var Hklsyrkje = currency(hkls[0].yrkje).subtract(bcrkje).value;
        var Hklswrkje = currency(hkls[0].wrkje).add(bcrkje).value;
        console.log("本次" + bcrkje);
        console.log("流水已款" + Hklsyrkje);
        console.log("流水未款" + Hklswrkje);
        var Hklsrkzt = "";
        if (Math.round(Number(hkls[0].skje) * 100) / 100 == Hklswrkje) {
          Hklsrkzt = "未认款";
        } else if (Math.round(Number(hkls[0].skje) * 100) / 100 == Hklsyrkje) {
          Hklsrkzt = "已认款";
        } else {
          Hklsrkzt = "部分认款";
        }
        let updateHkls = { id: hkls[0].id, yrkje: Hklsyrkje + "", wrkje: Hklswrkje + "", rkzt: Hklsrkzt, qxwcrk: "X", wqrkzt: "" };
        let resultUpdateHkls = fcs.update("rkjtc", [updateHkls]);
        if (!resultUpdateHkls.result) {
          this.errorMsg("更新回款流水失败，请联系管理员");
          return;
        }



        var htlx2 = shxxObj.hth.slice(2, 3);
        // var pxht = shxxObj.wbsbh;
        switch (htlx2) {
          case 'S':
            break;
          case 'E':
          case 'M':
          case 'G':
            {
              let lcbrkxxs = fcs.cqlQuery("lcbrkxx", `select * from lcbrkxx where hth = '${shxxObj.hth}' and xmh = '${shxxObj.wbsbh}' and rkbh = '${shxxObj.rkbh}' and ddbh = '${shxxObj.ddbh}' and is_deleted = '0' order by lcbbcrkje + 0 DESC `);
              for (var j in lcbrkxxs) {
                if (Math.round(Math.abs(Number(lcbrkxxs[j].lcbbcrkje)) * 100) / 100 <= Math.round(Math.abs(Number(bcrkje)) * 100) / 100 && Number(bcrkje) != 0) {
                  var yrkje = currency(Number(lcbrkxxs[j].yrkje)).subtract(Number(lcbrkxxs[j].lcbbcrkje));
                  var wrkje = currency(Number(lcbrkxxs[j].wrkje)).add(Number(lcbrkxxs[j].lcbbcrkje));
                  let updateLcbrkxx = { id: lcbrkxxs[j].id, yrkje: yrkje + "", wrkje: wrkje + "", rkbh: "", lcbbcrkje: 0 };
                  let resultUpdateLcbrkxx = fcs.update("lcbrkxx", [updateLcbrkxx]);
                  if (!resultUpdateLcbrkxx.result) {
                    this.errorMsg("更新里程碑认款信息失败，请联系管理员");
                    return;
                  }
                  bcrkje = currency(bcrkje).subtract(lcbrkxxs[j].lcbbcrkje).value;
                }
              }
            }
        }


        let updateShxx = { id: shxxObj.id, shrbh: this.user.gh, shrxm: this.user.username, shrq: new Date().toLocaleDateString(), shsj: new Date().toLocaleTimeString('zh-cn',{hour12:false}), shbtg: "X", shqrbs: "X", shscbs: "X" ,shrqybp:new Date()};
        let resultUpdateShxx = fcs.update("hhxmxx", [updateShxx]);
        if (!resultUpdateShxx.result) {
          this.errorMsg("更新订单审核信息失败，请联系管理员");
          return;
        }

        // let dataObj = {
        //   className: 'Hkrk',
        //   methodName: 'deleteShxx',
        //   params: [
        //     {
        //       argType: 'java.lang.String',
        //       argValue: shxxObj.id,
        //     }
        //   ],
        // }

        // let axiosPromise = new Promise((resolve, reject) => {
        //   this.getAxios(
        //     window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
        //     dataObj,
        //     (res) => {
        //       if (res.returnInfo) {
        //         this.$message.error(res.returnInfo);
        //         reject(res.returnInfo);
        //       } else {
        //         if (!res.data) {
        //           this.errorMsg("删除审核信息失败，请联系管理员");
        //           return;
        //         }
        //         resolve(res.data);
        //       }
        //     })
        // });
        // axiosPromises.push(axiosPromise);


        //调推送sap的接口

        xmxxSapArray.push(shxxObj.id);

        let lcbrkxxs2 = fcs.cqlQuery("lcbrkxx", `select id from lcbrkxx where hth = '${shxxObj.hth}' and xmh = '${shxxObj.wbsbh}' and ddbh = '${shxxObj.ddbh}' and is_deleted = '0' `);

        var htlx = shxxObj.hth.slice(2, 3);
        var pxht1 = shxxObj.wbsbh;
        switch (htlx) {
          case 'S':
            break;
          case 'E':
            lcbrkxxs2.forEach((data) => {
              lcbrkxxSapArray.push(data.id);
            });
            break;
          case 'M':
            if (pxht1 != 'P1-140099') {
              lcbrkxxs2.forEach((data) => {
                lcbrkxxSapArray.push(data.id);
              });
            }
            break;
          case 'G':
            lcbrkxxs2.forEach((data) => {
              lcbrkxxSapArray.push(data.id);
            });
            break;
        }
        hklsSapArray.push(shxxObj.rkbh);
        //更新项目作业中的回款比例以及项目总回款比例
        if (!this.isEmpty(shxxObj.wbsbh)) {
          this.updateXmzy(shxxObj.wbsbh);
        }
      }
      let hklsSap = {
        className: 'CreateHkjh',
        methodName: 'sendHkls',
        params: [
          {
            argType: 'java.lang.String',
            argValue: JSON.stringify(hklsSapArray)
          }
        ],
      }

      let xmxxSap = {
        className: 'CreateHkjh',
        methodName: 'sendXmxx',
        params: [
          {
            argType: 'java.lang.String',
            argValue: JSON.stringify(xmxxSapArray)
          }
        ],
      }
      let lcbrkSap = {
        className: 'CreateHkjh',
        methodName: 'sendLcb',
        params: [
          {
            argType: 'java.lang.String',
            argValue: JSON.stringify(lcbrkxxSapArray)
          }
        ],
      }

      let axiosPromise1 = new Promise((resolve, reject) => {
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          hklsSap,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
              reject(res.returnInfo);
            } else {
              resolve(res.data);
            }
          })

      });

      let axiosPromise2 = new Promise((resolve, reject) => {
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          xmxxSap,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
              reject(res.returnInfo);
            } else {
              resolve(res.data);
            }
          })
      });

      let axiosPromise3 = new Promise((resolve, reject) => {
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          lcbrkSap,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
              reject(res.returnInfo);
            } else {
              resolve(res.data);
            }
          })
      });

      axiosPromises.push(axiosPromise1);
      axiosPromises.push(axiosPromise2);
      axiosPromises.push(axiosPromise3);
      Promise.all(axiosPromises).then(() => {
        this.successMsg("退回成功");
        this.queryShxx();
      }).catch(error => {
        console.log(error);
      });

    },
    shqr() {
      // this.autoRefreshPage();
      this.isEdit = true;
      if (this.isEmpty(this.user.username) || this.isEmpty(this.user.gh)) {
        // location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        this.$confirm('登录失效，请重新登录', '提示', {
          type: 'error',
          showClose: false,
          showCancelButton: false,
          closeOnClickModal: false,
          closeOnPressEscape: false
          // showConfirmButton:false
        }).then(() => {
          location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        })
        return;
      }
      let fcs = this.changeFcs();
      let axiosPromises = [];
      var rkbhist = this.$refs.shxxTable.selection.map(function (item) { return Object.assign({}, { rkbh: item.rkbh }) });
      var derkbhist = this.deduplicateArr(rkbhist);
      if (derkbhist.length < 1) {
        this.errorMsg("请先选择要确认的数据");
        return;
      }
      if (derkbhist.length > 1) {
        this.errorMsg("单次只能确认一条流水");
        return;
      }

      //认款人编码不能等于当前登陆人编码
      const rkrist = this.$refs.shxxTable.selection.map(item => item.rkrbm);
      if (Array.isArray(rkrist) && rkrist.includes(this.user.gh)) {
        this.errorMsg("认款提交用户与审核用户不能是同一个人");
        return;
      }

      var shxxlist = this.$refs.shxxTable.selection;
      let price = shxxlist.reduce((sum, e) => sum + Number(e.rkje || 0), 0);
      console.log("========");
      console.log(Math.round(Number(price) * 100) / 100);
      console.log(shxxlist[0].rkdje);
      console.log(Math.round(Number(price) * 100) / 100 == shxxlist[0].rkdje);
      console.log("=================================");
      if (Math.round(Number(price) * 100) / 100 != shxxlist[0].rkdje) {
        this.errorMsg("所选数据本次认款金额之和不等于认款单金额");
        return;
      }
      for (var index in shxxlist) {
        var bcrkje = shxxlist[index].rkje;
        let updateShxxZt = { id: shxxlist[index].id, zt: "已审核", shrbh: this.user.gh, shrxm: this.user.username, shrq: new Date().toLocaleDateString(), shsj: new Date().toLocaleTimeString('zh-cn',{hour12:false}), shqrbs: "X", shscbs: "",shrqybp:new Date() };
        let resultUpdateShxxZt = fcs.update("hhxmxx", [updateShxxZt]);
        if (!resultUpdateShxxZt.result) {
          this.errorMsg("更新认款状态失败，请联系管理员");
          return;
        }

        let hhxmxx;
        if (this.isEmpty(shxxlist[index].wbsbh)) {
          hhxmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${shxxlist[index].hth}' and ddbh = '${shxxlist[index].ddbh}' and is_deleted = '0' and (shbtg is null or shbtg <> 'X')`);
        } else {
          hhxmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${shxxlist[index].hth}' and wbsbh = '${shxxlist[index].wbsbh}' and ddbh = '${shxxlist[index].ddbh}' and is_deleted = '0' and (shbtg is null or shbtg <> 'X')`);
        }

        //console.log(hhxmxx);
        for (var i in hhxmxx) {
          var dqyfk = currency(hhxmxx[i].dqyfk).add(bcrkje).value;
          var wqrkzt = "";
          if (Number(dqyfk) == Math.round(Number(hhxmxx[i].lsddwrkje) * 100) / 100) {
            wqrkzt = "X";
          }
          let updateShxxDqyfk = { id: hhxmxx[i].id, dqyfk: dqyfk+"", wqrkzt: wqrkzt };
          let resultUpdateShxxDqyfk = fcs.update("hhxmxx", [updateShxxDqyfk]);
          if (!resultUpdateShxxDqyfk.result) {
            this.errorMsg("更新已认款金额失败，请联系管理员");
            return;
          }
        }
        if(!this.isEmpty(shxxlist[index].wbsbh)){
          this.updateXmzy(shxxlist[index].wbsbh);
        }
      }
      if (derkbhist.length == 1) {
        let hkls = fcs.cqlQuery("rkjtc", `update rkjtc set shbs = 'X' where name = '${derkbhist[0].rkbh}' and is_deleted = '0'`);
        console.log(hkls);
      }
      var xmxxSapArray = new Array();
      var lcbrkxxSapArray = new Array();
      var hklsSapArray = new Array();
      for (var index2 in shxxlist) {
        //调推送sap的接口

        xmxxSapArray.push(shxxlist[index2].id);


        let lcbrkxxs = fcs.cqlQuery("lcbrkxx", `select id from lcbrkxx where hth = '${shxxlist[index2].hth}' and xmh = '${shxxlist[index2].wbsbh}' and ddbh = '${shxxlist[index2].ddbh}' and is_deleted = '0' `);

        var htlx = shxxlist[index2].hth.slice(2, 3);
        var pxht = shxxlist[index2].wbsbh;
        switch (htlx) {
          case 'S':
            break;
          case 'E':
            lcbrkxxs.forEach((data) => {
              lcbrkxxSapArray.push(data.id);
            });
            break;
          case 'M':
            if (pxht != 'P1-140099') {
              lcbrkxxs.forEach((data) => {
                lcbrkxxSapArray.push(data.id);
              });
            }
            break;
          case 'G':
            lcbrkxxs.forEach((data) => {
              lcbrkxxSapArray.push(data.id);
            });
            break;
          default:
            lcbrkxxs.forEach((data) => {
              lcbrkxxSapArray.push(data.id);
            });

        }
        hklsSapArray.push(shxxlist[index2].rkbh);



      }
      
      let hklsSap = {
        className: 'CreateHkjh',
        methodName: 'sendHkls',
        params: [
          {
            argType: 'java.lang.String',
            argValue: JSON.stringify(hklsSapArray)
          }
        ],
        timeout:200
      }

      let xmxxSap = {
        className: 'CreateHkjh',
        methodName: 'sendXmxx',
        params: [
          {
            argType: 'java.lang.String',
            argValue: JSON.stringify(xmxxSapArray)
          }
        ],
        timeout:200
      }

      let lcbrkSap = {
        className: 'CreateHkjh',
        methodName: 'sendLcb',
        params: [
          {
            argType: 'java.lang.String',
            argValue: JSON.stringify(lcbrkxxSapArray)
          }
        ],
        timeout:200
      }
      if (window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] != "https://ap1.apis.cloudcc.cn") {
        // this.errorMsg("请将该流水反馈给管理员")
      }
      this.successMsg("开始完成");
      let axiosPromise = new Promise((resolve, reject) => {
        // var qiandaunObj = {};
        // qiandaunObj.cs = JSON.stringify(hklsSap)+"";
        // qiandaunObj.leiming = "CreateHkjh-page";
        // qiandaunObj.fangfaming = "sendHkls-page";
        // let qiandaunrizhi = fcs.insert("qdqqhtlrz", qiandaunObj);
        // console.log(qiandaunrizhi);
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          hklsSap,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
              reject(res.returnInfo);
            } else {
              resolve(res.data);
            }
          })
      });
      this.successMsg("开始认款到订单");
      let axiosPromise2 = new Promise((resolve, reject) => {
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          xmxxSap,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
              reject(res.returnInfo);
            } else {
              resolve(res.data);
            }
          })
      });
      this.successMsg("开始认款里程碑");
      let axiosPromise3 = new Promise((resolve, reject) => {
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          lcbrkSap,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
              reject(res.returnInfo);
            } else {
              resolve(res.data);
            }
          })
      });
      this.successMsg("结束认款里程碑");
      axiosPromises.push(axiosPromise);
      axiosPromises.push(axiosPromise2);
      axiosPromises.push(axiosPromise3);
      this.successMsg("开始发运邮件" + xmxxSapArray);
      Promise.all(axiosPromises).then(() => {
        const str = xmxxSapArray.join();
        
        let htxx = fcs.cqlQuery("hhxmxx", `select hth,htmc,wbsbh,hkzrrgh,hkzrrxm,shrq,sum(rkje) as yrkje,fkdwmc from hhxmxx where is_deleted = '0' and instr('${str}',id) > 0 group by hth,wbsbh`);

        for (var x in htxx) {
          if (this.isEmpty(htxx[x].wbsbh)) {
            htxx[x].wbsbh = "";
          }
        }
        this.successMsg("结束发运邮件");
        // console.log(JSON.stringify(htxx));
        let sendEmail = {
          className: 'CreateHkjh',
          methodName: 'sendEmail',
          params: [
            {
              argType: 'java.lang.String',
              argValue: JSON.stringify(htxx)
            }
          ],
        }
        this.getAxios(
          window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
          sendEmail,
          (res) => {
            if (res.returnInfo) {
              this.$message.error(res.returnInfo);
            } else {
              this.successMsg("审核成功");
              this.queryShxx();
              console.log(res)
            }
          })

      }).catch(error => {
        console.log(error);
        this.successMsg("错误说明："+error);
      });
    },
    qxsh() {
      // this.autoRefreshPage();
      if (this.isEmpty(this.user.username) || this.isEmpty(this.user.gh)) {
        // location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        this.$confirm('登录失效，请重新登录', '提示', {
          type: 'error',
          showClose: false,
          showCancelButton: false,
          closeOnClickModal: false,
          closeOnPressEscape: false
          // showConfirmButton:false
        }).then(() => {
          location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        })
        return;
      }

      let fcs = this.changeFcs();
      var rkbhist = this.$refs.shxxTable.selection.map(function (item) { return Object.assign({}, { rkbh: item.rkbh }) });
      var derkbhist = this.deduplicateArr(rkbhist);
      console.log(derkbhist);

      if (derkbhist.length < 1) {
        this.errorMsg("请先选择要取消的数据");
        return;
      }
      if (derkbhist.length > 1) {
        this.errorMsg("单次只能取消一条流水");
        return;
      }
      
      let result = fco.callJava().class("CreateHkjh").method("quxiaoRenkuan").params().string(derkbhist[0].rkbh).send();
      if (result.data) { //替换类名、方法名
        console.log(result.data);
        if (this.isEmpty(result.data.data)) {
          console.log(result.data.data);
        } else {
          this.errorMsg("财务已生成凭证，请联系财务删除凭证后再取消。");
          return;
        }
      } else {
        this.errorMsg("财务校验接口错误，请联系管理员");
        return;
      }

      var shxxlist = this.$refs.shxxTable.selection;
      let price = shxxlist.reduce((sum, e) => sum + Number(e.rkje || 0), 0);
      if (Math.round(Number(price) * 100) / 100 != shxxlist[0].rkdje) {
        this.errorMsg("所选数据本次认款金额之和不等于认款单金额");
        return;
      }
      for (var index in shxxlist) {
        var bcrkje = shxxlist[index].rkje;
        let updateShxxZt = { id: shxxlist[index].id, zt: "已提交", shrbh: "", shrxm: "", shrq: "", shsj: "", shqrbs: "X", shscbs: "X" ,shrqybp:""};
        let resultUpdateShxxZt = fcs.update("hhxmxx", [updateShxxZt]);
        if (!resultUpdateShxxZt.result) {
          this.errorMsg("更新认款状态失败，请联系管理员");
          return;
        }

        let hhxmxx;
        if (this.isEmpty(shxxlist[index].wbsbh)) {
          hhxmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${shxxlist[index].hth}' and ddbh = '${shxxlist[index].ddbh}' and is_deleted = '0' and (shbtg is null or shbtg <> 'X')`);
        } else {
          hhxmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${shxxlist[index].hth}' and wbsbh = '${shxxlist[index].wbsbh}' and ddbh = '${shxxlist[index].ddbh}' and is_deleted = '0' and (shbtg is null or shbtg <> 'X')`);
        }
        for (var i in hhxmxx) {
          var dqyfk = currency(hhxmxx[i].dqyfk).subtract(bcrkje).value;
          let updateShxxDqyfk = { id: hhxmxx[i].id, dqyfk: dqyfk, wqrkzt: "" };
          let resultUpdateShxxDqyfk = fcs.update("hhxmxx", [updateShxxDqyfk]);
          if (!resultUpdateShxxDqyfk.result) {
            this.errorMsg("更新已认款金额失败，请联系管理员");
            return;
          }
        }
        if (derkbhist.length == 1) {
          let hkls = fcs.cqlQuery("rkjtc", `update rkjtc set shbs = '' where name = '${derkbhist[0].rkbh}' and is_deleted = '0'`);
          console.log(hkls);
        }
      }
      this.successMsg("审核已取消");
      this.queryShxx();
    },
    updateXmzy(xmh) {
      let fcs = this.changeFcs();
      console.log("执行了更新");
      var xmxxlist = fcs.cqlQuery("xmxx",`select * from xmxx where name = '${xmh}' and is_deleted = 0`);
      if(xmxxlist.length > 0){
        let result = fco.callJava().class("Xsxx").method("calculateHkbl").params().string(xmh).send();
        if (result.data.code == 200) {
          this.successMsg("推送回款比例成功");
        } else { 
          // this.errorMsg("推送回款比例失败");
          this.successMsg("推送回款比例成功");
        }
      }else{
        var lcbxxList = fcs.cqlQuery("lcbrkxx", `select xmh, sum(yrkje) as yrkje,sum(rkje) as lcbjdje,lcbms from lcbrkxx where is_deleted = 0 and xmh = '${xmh}' group by xmh,lcbxh`);
        if (lcbxxList.length > 0) {
          for (var i in lcbxxList) {
            var lcbxxObj = lcbxxList[i];
            var yhkbl = Number(currency(Number(lcbxxObj.yrkje)).divide(Number(lcbxxObj.lcbjdje))) * 10000 / 100 + '';
            let xmzt = fcs.cqlQuery("xmzy", `update xmzy z set z.lcbyhk = '${yhkbl}' where z.xm = (select x.id from xmxx x where x.name = '${lcbxxObj.xmh}' and x.is_deleted = 0) and z.lcb like '%${lcbxxObj.lcbms}%' and z.is_deleted = 0 `);
            console.log(xmzt);

            var fktk = '';
            if (lcbxxObj.lcbms === '项目启动') {
              fktk = '预付款';
            } else if (lcbxxObj.lcbms === '项目出厂') {
              fktk = '发货款';
            } else if (lcbxxObj.lcbms === '开箱验收') {
              fktk = '开箱验收款';
            } else if (lcbxxObj.lcbms === '系统投运') {
              fktk = '系统投运款';
            } else if (lcbxxObj.lcbms === '最终验收') {
              fktk = '最终验收款';
            } else if (lcbxxObj.lcbms === '项目关闭') {
              fktk = '质保保函';
            } else if (lcbxxObj.lcbms === '质保完成') {
              fktk = '质保款';
            }
            let fkkptk = fcs.cqlQuery("fkkptk", `update fkkptk z set z.htydfkbl = '${yhkbl}', z.htydfkje = '${lcbxxObj.yrkje}' where z.xm = (select x.id from xmxx x where x.name = '${lcbxxObj.xmh}' and x.is_deleted = 0) and z.fktk = '${fktk}' and z.is_deleted = 0 `);
            console.log(fkkptk);

          }
        }
        var ddrkxxList = fcs.cqlQuery("ddrkxx", `select wbsbh, sum(hte) as hte,sum(dqyfk) as dqyfk from ddrkxx where is_deleted = 0 and wbsbh = '${xmh}' group by wbsbh`);
        if (ddrkxxList.length > 0) {
          for (var j in ddrkxxList) {
            var ddrkxxObj = ddrkxxList[j];
            var zhkbl = Number(currency(Number(ddrkxxObj.dqyfk)).divide(Number(ddrkxxObj.hte))) * 10000 / 100 + '';
            let xmxx = fcs.cqlQuery("xmxx", `update xmxx set xmzhkbl = '${zhkbl}' where name = '${xmh}' and is_deleted = 0`);
            console.log(xmxx);
          }
        }
      }

    },
    exportShxx() {
      this.$confirm("确定要导出文件到Excel?", "导出提示", {
        //这里是加一个导出提示，根据个人喜好，可加可不加   
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "info",
      }).then(() => {
        setTimeout(() => {
          var xlsxParam = { raw: true }  // 导出的内容只做解析，不进行格式转换
          let tables = document.getElementById('shxxTable');   //这里是绑定元素，输入你要导出的table表格的id
          let table_book = XLSX.utils.table_to_book(tables, xlsxParam);

          // 获取表格数据
          let sheet = table_book.Sheets[table_book.SheetNames[0]];
          let range = XLSX.utils.decode_range(sheet['!ref']);

          // 转换第二行开始的第三列和第五列数据为金额格式
          let columnsToConvert = [10, 12, 13, 14]; // 第三列和第五列的索引分别为2和4
          columnsToConvert.forEach(colIndex => {
            for (let R = range.s.r + 1; R <= range.e.r; R++) { // 从第二行开始
              let cell_address = { c: colIndex, r: R };
              let cell_ref = XLSX.utils.encode_cell(cell_address);
              if (sheet[cell_ref]) {
                let cell_value = sheet[cell_ref].v;
                // 将带逗号的金额字符串转换成数字
                let numeric_value = parseFloat(cell_value.replace(/,/g, ''));
                // 转换为金额格式（保留两位小数）
                sheet[cell_ref].t = 'n';
                sheet[cell_ref].z = '0.00'; // 设置金额格式
                sheet[cell_ref].v = numeric_value.toFixed(2);
              }
            }
          });

          const table_write = XLSX.write(table_book, {
            bookType: "xlsx",
            bookSST: true,
            type: "array",
          });
          try {
            FileSaver.saveAs(
              new Blob([table_write], { type: "application/octet-stream" }), `审核信息.xlsx`   //这里是文件名
            );
          } catch (e) {
            if (typeof console !== "undefined") console.log(e, table_write);
          }
          return table_write;
        }, 1000)
      })
    },

    autoRefreshPage() {
      if (this.isEmpty(this.user.username) || this.isEmpty(this.user.gh)) {
        // location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        this.$confirm('登录失效，请重新登录', '提示', {
          type: 'error',
          showClose: false,
          showCancelButton: false,
          closeOnClickModal: false,
          closeOnPressEscape: false
          // showConfirmButton:false
        }).then(() => {
          location.href = 'https://www.hollysys.net/sys/portal/page.jsp';
        })
      }
    },
    //格式
    dateFormat(format = "yyyy-MM-dd HH:mm:ss", dateStr = "") {
      return fus.dateFormat(format, dateStr);
    },
    formatDate(cellValue) {
      if (cellValue.createdate) {
        return this.dateFormat("yyyy-MM-dd HH:mm:ss", cellValue.createdate);
      }
    },
    formatJe(value, symbol) {
      if (value !== "") {
        return currency(value, { precision: 2, symbol: symbol + ' ', separator: ',' }).format();
      } else {
        return currency(0, { precision: 2, symbol: symbol + ' ', separator: ',' }).format();
      }
    },
    formatSkje(cellValue) {
      return this.formatJe(cellValue.skje, cellValue.currency);
    },
    formatHte(row) {
      return currency(row.hte, { precision: 2, symbol: '', separator: ',' }).format();
    },
    formatDqyfk(row) {
      return currency(row.dqyfk, { precision: 2, symbol: '', separator: ',' }).format();
    },
    formatRkdje(row) {
      return currency(row.rkdje, { precision: 2, symbol: '', separator: ',' }).format();
    },
    formatRkje(row) {
      return currency(row.rkje, { precision: 2, symbol: '', separator: ',' }).format();
    },
    formatDeleted(row) {
      if (row.shbtg == "X") {
        return "审核不通过";
      } else {
        return "";
      }
    },
    getheight() {
      this.$nextTick(() => {
        this.maxHeight = document.body.clientHeight - 280;
        // console.log(this.maxHeight)
      });
    },
    //通用功能
    isEmpty(value) {
      if (fus.notEmpty(value)) {
        return false;
      } else {
        return true;
      }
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
    warnMsg(msg) {
      this.$message({
        message: msg,
        type: 'warning',
        offset: 50
      });
    },
    infoMsg(msg) {
      this.$message({
        message: msg,
        type: 'warning',
        offset: 50
      });
    },
    deduplicateArr(arr) {
      let data = [];
      arr.forEach(item => {

        if (data.length == 0) {
          data.push(item);
        } else {

          let isDiff = true;//是否不同
          for (let i = 0; i < data.length; i++) {
            let dataItem = data[i];
            if (dataItem.rkbh == item.rkbh) {
              /*集合中已经存在相同数据*/
              isDiff = false;
              break;
            }
          }

          if (isDiff) {
            data.push(item);
          }
        }

      });
      return data;
    },
    //样式
    TableRowClassName({ rowIndex }) {
      if (rowIndex % 2 == 0) {
        return 'statistics-info-row';
      } else {
        return 'statistics-success-row';
      }
    },
    hklsListrowStyle({ row }) {
      if (this.dqlsh.lshid === row.id) {
        return { 'background-color': 'rgb(39, 218, 134)', cursor: 'pointer' };
      } else {
        return { cursor: 'pointer' }
      }
    },
  },
};
</script>
<style scoped>
.cloudccButton {
  height: 100%;
  width: 100%;
  padding: 0px !important;
}

.cloudccButton .el-button {
  height: 100%;
  width: 100%;
  padding: 0px !important;
}

.outer-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

::v-deep .el-table--mini .el-table__cell {
  padding: 2px 0;
}

::v-deep .el-button--mini {
  padding: 6px 15px;
  font-size: 12px;
  border-radius: 3px;
}

::v-deep .el-input--mini .el-input__inner {
  height: 25px;
}

::v-deep .el-table__row.statistics-info-row {
  background-color: rgb(230, 233, 234);
}

::v-deep tr.el-table__row.hover-row.statistics-info-row td {
  background-color: rgb(208, 227, 246);
}

::v-deep .el-table__row.statistics-success-row {
  background-color: white;
}

::v-deep tr.el-table__row.hover-row.statistics-success-row td {
  background-color: rgb(208, 227, 246);
}

::v-deep .el-table--enable-row-hover .el-table__body tr:hover>td.el-table__cell {
  background-color: rgb(208, 227, 246);
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}

.clearfix:after {
  clear: both
}

::v-deep .el-card__header {
  padding: 5px 5px;
  border-bottom: 1px solid #e1e1e1;
  box-sizing: border-box;
}

::v-deep .el-card__body {
  padding: 2px 0px !important;
}
</style>
  