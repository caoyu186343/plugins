<template>
  <div class="outer-wrap">
    <!-- <el-upload :auto-upload="true" :show-file-list="false" :data="params" :headers="headers" :before-upload="beforeUpload"
      :on-success="successReload" :on-error="uploadError" :action="action" ref="upload">
      <el-button slot="trigger" type="primary" size="mini">上传文件</el-button>
    </el-upload>
    <el-button v-if="fjxx.fileId" v-on:click="deleteFjxx" icon="el-icon-delete" size="mini"></el-button>
    <div>
      <i v-if="fjxx.fileId" class="el-icon-download" style="cursor: pointer;" @click="downloadFile(fjxx.fileId)"></i>
    </div> -->
    <div style="margin: 0 20px;">
      <el-form :inline="true" class="demo-form-inline" @submit.native.prevent width="100%">
        <el-form-item style="margin-bottom: 0;">
          <el-input size="mini" placeholder="付款单位" v-model="search.fkdw" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-bottom: 0;">
          <el-button @click="queryHkls" size="mini" type="primary">查询</el-button>
          <el-button size="mini" type="success" @click="exportHkls" style="display: none;">导出</el-button>
        </el-form-item>
        <!-- <el-form-item style="margin-bottom: 0;">
          <el-input size="mini" placeholder="请输入认款编号" v-model="search.rkbh" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-bottom: 0;">
          <el-button @click="updateHklsfromERP" size="mini" type="primary">更新</el-button>
        </el-form-item> -->
      </el-form>

      <el-table id="hlshTable" :data="hklsList" size="mini" :max-height="150" height="150"
        :row-class-name="TableRowClassName" @row-click="clickHkls" :row-style="hklsListrowStyle"
        :header-cell-style="{ background: 'rgb(210,225,254)' }" border>
        <el-table-column label="序号" type="index" />
        <el-table-column label="公司代码" prop="gsdm" :show-overflow-tooltip="true" />
        <el-table-column label="公司名称" prop="gsmcwb" :show-overflow-tooltip="true" />
        <el-table-column label="认款编号" prop="name" :show-overflow-tooltip="true" />
        <el-table-column label="付款单位编码" prop="fkdwbm" :show-overflow-tooltip="true" />
        <el-table-column label="付款单位名称" prop="fkdwmc" :show-overflow-tooltip="true" min-width="200px" />
        <el-table-column label="收款方式" prop="skfsmc" show-overflow-tooltip />
        <el-table-column label="收款日期" prop="skrqcc" :show-overflow-tooltip="true" :formatter="formatDate" />
        <el-table-column label="收款金额" prop="skje" show-overflow-tooltip :formatter="formatSkje" min-width="150px" />
        <el-table-column label="出票行" prop="cph" show-overflow-tooltip />
        <!-- <el-table-column label="已认款金额" prop="yrkje" show-overflow-tooltip width="140px" />
        <el-table-column label="认款进度" prop="rkjd" show-overflow-tooltip width="100px" />
        <el-table-column label="未认款金额" prop="wrkje" show-overflow-tooltip width="140px" /> -->
      </el-table>

      <div style="float:right;margin-top: 5px;padding-right: 20px;">总金额：{{ totalSkje }}</div>
    </div>

    <div style="margin: 0 20px;">
      <el-form :inline="true" class="demo-form-inline" @submit.native.prevent width="100%">
        <el-form-item style="margin-bottom: 0;">
          <el-input size="mini" placeholder="合同号" v-model="search.ht" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-bottom: 0;">
          <el-button @click="queryXmxx" size="mini" type="primary">查询</el-button>
          <el-button size="mini" type="success" @click="exportXmxx" style="display: none;">导出</el-button>
        </el-form-item>
        <el-form-item style="margin-bottom: 0;">
          <el-input size="mini" placeholder="请输入合同号" v-model="search.hth" clearable></el-input>
        </el-form-item>
        <el-form-item style="margin-bottom: 0;">
          <el-button @click="updateXmxxfromERP" size="mini" type="primary">更新</el-button>
        </el-form-item>
      </el-form>

      <el-table id="xmxxTable" :data="xmxxList" size="mini" :max-height="250" height="250"
        :row-class-name="TableRowClassName" ref="xmxxref" :header-cell-style="hideColumn" @cell-click="clickXmxx"
        :cell-style="cellStyleXmxx" :row-style="xmxxListrowStyle" border>
        <el-table-column label="序号" type="index" ref="xuhao" />
        <el-table-column label="公司代码" prop="gsdm" :show-overflow-tooltip="true" />
        <el-table-column label="合同号" prop="hth" :show-overflow-tooltip="true" min-width="120px" />
        <el-table-column label="合同名称" prop="htmc" :show-overflow-tooltip="true" min-width="200px" />
        <el-table-column label="销售组织" prop="xszz" :show-overflow-tooltip="true" />
        <el-table-column label="合同额" prop="hte" :show-overflow-tooltip="true" :formatter="formatHte" min-width="150px" />
        <el-table-column label="合同币种" prop="htbz" show-overflow-tooltip />
        <el-table-column label="当前已收款" prop="dqyfk" :show-overflow-tooltip="true" min-width="150px"
          :formatter="formatDqyfk" />
        <el-table-column label="当前未收款" prop="dqwfk" show-overflow-tooltip min-width="150px" :formatter="formatDqwfk" />
        <el-table-column label="甲方编码" prop="jfbm" show-overflow-tooltip />
        <el-table-column label="甲方名称" prop="jfmc" show-overflow-tooltip min-width="200px" />
        <el-table-column label="回款人工号" prop="hkzrrgh" show-overflow-tooltip min-width="100px" />
        <el-table-column label="回款人姓名" prop="hkzrrxm" show-overflow-tooltip min-width="100px" />
        <el-table-column label="订单号" prop="ddbh" show-overflow-tooltip min-width="150px" />
        <el-table-column label="订单类型" prop="ddlx" show-overflow-tooltip />
        <el-table-column label="WBS编号" prop="wbsbh" show-overflow-tooltip />
        <el-table-column label="签订日期" prop="qdrq" show-overflow-tooltip :formatter="formatDate" min-width="100px" />
        <el-table-column label="签订人" prop="qdr" show-overflow-tooltip />
        <el-table-column label="是否代付" prop="sfdf" show-overflow-tooltip />
        <el-table-column label="代付单位" prop="dfdwmc" show-overflow-tooltip />
        <el-table-column label="代付证明文件" prop="dfwjmc" show-overflow-tooltip min-width="200px" />
        <el-table-column label="代付文件操作" width="120px">
          <!-- <el-table-column align="center" width="40px" label="上传">
            <el-upload :auto-upload="true" :show-file-list="false" :data="this.params" :headers="headers"
              :before-upload="beforeUpload" :on-success="successReload" :on-error="uploadError" :action="action"
              ref="upload">
              <i class="el-icon-upload" size="small"></i>
            </el-upload>
          </el-table-column> -->
          <el-table-column align="center" width="40px" label="上传">
            <template slot-scope="scope">
              <el-upload :auto-upload="true" :show-file-list="false" :data="params" :headers="headers"
                :before-upload="(file) => { beforeUpload(file) }"
                :on-success="(response) => { successReload(response, scope.row, scope.$index) }" :on-error="uploadError"
                :action="action" :ref="'upload' + scope.$index">
                <i class="el-icon-upload" size="small"></i>
              </el-upload>
            </template>
          </el-table-column>
          <el-table-column align="center" width="40px" label="下载">
            <template slot-scope="scope">
              <i v-if="scope.row.dfwjid" class="el-icon-download" @click="downloadFile(scope.row.dfwjid)"
                size="small"></i>
            </template>
          </el-table-column>
          <el-table-column align="center" width="40px" label="删除">
            <template slot-scope="scope">
              <i v-if="scope.row.dfwjid" v-on:click="deleteFjxx(scope.row)" class="el-icon-delete" size="small"></i>
            </template>
          </el-table-column>
        </el-table-column>
      </el-table>
    </div>
    <div style="margin: 0 20px;padding-top: 5px;">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span style="line-height: 25px;">当前合同里程碑信息</span>
        </div>
        <el-table :data="lcbxxList" size="mini" :max-height="200" height="200" :row-class-name="TableRowClassName"
          :header-cell-style="{ background: 'rgb(210,225,254)' }" border>
          <el-table-column label="序号" type="index" />
          <el-table-column label="合同号" prop="hth" show-overflow-tooltip />
          <el-table-column label="里程碑节点" prop="lcbjd" show-overflow-tooltip />
          <el-table-column label="百分比" prop="lcbbfb" show-overflow-tooltip :formatter="formatHkbl" />
          <el-table-column label="里程碑金额" prop="rkje" show-overflow-tooltip :formatter="formatHtydhkje"
            min-width="150px" />
          <el-table-column label="累计金额" prop="ljje" show-overflow-tooltip :formatter="formatLjje" min-width="150px" />
          <el-table-column label="里程碑确认时间" prop="lcbjhsj" show-overflow-tooltip :formatter="formatDate" />
          <el-table-column label="里程碑节点描述" prop="lcbms" show-overflow-tooltip />
        </el-table>
      </el-card>

    </div>
    <div style="margin: 0px 20px; padding-top: 5px;">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span style="line-height: 25px;">本次收款信息</span>
          <el-button style="float: right" size="mini" @click="submitRenkuan" type="primary">提交认款</el-button>
        </div>
        <el-table :data="skxxList" size="mini" @cell-dblclick="tabClick" :row-class-name="TableRowClassName"
          :header-cell-style="{ background: 'rgb(210,225,254)' }" border>
          <el-table-column label="公司代码" prop="gsdm" :show-overflow-tooltip="true" />
          <!-- <el-table-column label="公司名称" prop="gsmcwb" :show-overflow-tooltip="true" /> -->
          <el-table-column label="认款编号" prop="name" :show-overflow-tooltip="true" />
          <el-table-column label="收款方式" prop="skfsmc" show-overflow-tooltip />
          <el-table-column label="收款日期" prop="skrqcc" :show-overflow-tooltip="true" :formatter="formatDate" />
          <el-table-column label="付款单位编码" prop="fkdwbm" :show-overflow-tooltip="true" />
          <el-table-column label="付款单位名称" prop="fkdwmc" :show-overflow-tooltip="true" min-width="200px" />
          <el-table-column label="收款金额" prop="skje" show-overflow-tooltip :formatter="formatSkje" min-width="150px" />
          <el-table-column label="未认款金额" prop="wrkje" show-overflow-tooltip :formatter="formatWrkje" min-width="150px" />
          <!-- <el-table-column label="本次认款金额" prop="bcrkje" show-overflow-tooltip :formatter="formatBcrkje" /> -->
          <el-table-column label="本次认款金额" min-width="150px">
            <template v-slot="scope">
              <div v-if="scope.row.isbcrkje == true">
                <el-input type="number" size="mini" min="1" v-model="scope.row.bcrkje"
                  @keyup.enter.native="handleExitBcrkje(scope.row)" />
              </div>
              <div v-else>
                {{ formatJe(scope.row.bcrkje, scope.row.currency) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="备注" prop="bz" show-overflow-tooltip />
        </el-table>
      </el-card>
      <!-- <el-form :inline="true" class="demo-form-inline" @submit.native.prevent width="100%">
        <el-form-item style="margin-bottom: 0;">
          <span style="font-size: 12px;">本次收款信息</span>
        </el-form-item>
        <el-form-item style="margin-bottom: 0;float: right;">
          <el-button size="mini" @click="submitRenkuan">提交认款</el-button>
        </el-form-item>
      </el-form> -->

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
// Vue.prototype.$FileSaver = FileSaver;
// Vue.prototype.$XLSX = XLSX;
export default {
  name: "hls_hkrk_hh",
  props: {
    elePropObj: {
      type: Object,
      default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022" }),
      // default: () => ({ username: "sandbox.dev@hollysys.com", password: "Admin2023!" }),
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
        component: "hls-hkrk-hh",
        // 按钮
        compName: "杭和回款认款",
        icon: "#icon-anniu",
        sort: 1,
        compDesc: "杭和回款认款",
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
      components: {

      },
      userId: "",
      search: {
        fkdw: "",
        ht: "",
        fkdwbm: "",
        lsid: "",
        rkbh: "",
        hth: ""
      },
      dqlsh: {
        lshid: "",
        fkdwbm: "",
        name: "",
      },
      xmxx: {
        id: "",
        xmh: "",
        hth: ""
      },
      hklsList: [],
      xmxxList: [],
      lcbxxList: [],
      skxxList: [],
      lshid: "",
      action: "https://ap1.apis.cloudcc.cn/api/file/upload",

      params: {
        fileName: "",
        groupid: "",
        libid: "",
        parentid: "",
        isFromEmail: ""
      },
      headers: {
        Accesstoken: ""
      },
      fjxx: {
        fileId: "",
        fileName: "",

      },
      userInfo: {},
      totalSkje: "",
      intervalId: null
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
    this.initParams();
    fco.init().username(this.propObj.username).password(this.propObj.password).init();
    this.loadData();
  },
  mounted() {
    if (this.$Components.get("editMode") == "edit") {
      // 编辑模式不触发
      return;
    }
    let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
    myMounted(this);
    // this.autoRefreshPage();
    this.intervalId = setInterval(this.autoRefreshPage, 1000 * 60 * 60);
  },
  destroyed() {
    let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
    myDestroyed(this);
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
        }
      };
    },
    initParams() {
      this.headers.Accesstoken = window.$CCDK.CCToken.getToken();
      this.action = window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + "/api/file/upload";
    },
    beforeUpload(file) {
      this.params.fileName = file.name;
    },
    successReload(response, row, index) {
      // let fcs = this.changeFcs();
      row.dfwjmc = response.data.name;
      row.dfwjid = response.data.fileid;
      row.sfdf = "是";
      // let update = { id: row.id, lastmodifybyid: this.userId, dfwjmc: row.dfwjmc, dfwjid: row.dfwjid, sfdf: row.sfdf };
      // let result = fcs.update("ddrkxx", [update]);
      // if (result.result) {
      //   this.successMsg("上传文件成功");
      // } else {
      //   this.errorMsg(result.returnInfo);
      // }
      this.$refs['upload' + index].clearFiles();
    },
    uploadError(err, file, fileList) {
      console.log(err);
      console.log("========================");
      console.log(file);
      console.log("========================");
      console.log(fileList);
    },
    getUploadParams() {
      return fco.getOpenParams();
    },
    downloadFile(fileId) {
      fco.downloadFile(fileId);
    },
    deleteFjxx(xmxx) {
      // let fcs = this.changeFcs();
      this.$confirm('此操作将删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        xmxx.dfwjid = "";
        xmxx.dfwjmc = "";
        xmxx.sfdf = "";
        xmxx.dfdwmc = "";
        // let update = { id: xmxx.id, lastmodifybyid: this.userId, dfwjmc: xmxx.dfwjmc, dfwjid: xmxx.dfwjid, sfdf: xmxx.sfdf };
        // let result = fcs.update("ddrkxx", [update]);
        // if (result.result) {
        //   this.successMsg("删除成功！");
        // } else {
        //   this.errorMsg(result.returnInfo);
        // }
      }).catch(() => {
        this.infoMsg("已取消删除");
      });
    },
    loadData() {
      let fcs = this.changeFcs();

      var userInfo1 = window.$CCDK.CCUser.getUserInfo();
      this.userId = userInfo1.userId;
      let userInfo = fcs.cqlQuery("ccuser", `select * from ccuser where id = '${this.userId}' and is_deleted = '0'`);
      if (userInfo.length > 0) {
        this.userInfo.username = userInfo[0].name;
        this.userInfo.gh = userInfo[0].employeenum;
      }


      let rkjtcs = fcs.cqlQuery("rkjtc", `select * from rkjtc r where (r.rkzt = '未认款' or r.rkzt = '部分认款' or (r.rkzt = '已认款' and (r.shbs <> 'X' or r.shbs is null))) and r.is_deleted = '0' and r.recordtype = '2023C52E69FE213s0l4p' and r.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by r.gsdm , r.skrqcc desc,r.name desc `);
      this.hklsList = rkjtcs;
      this.totalSkje = currency(rkjtcs.reduce((sum, e) => sum + Number(e.skje || 0), 0), { precision: 2, symbol: '', separator: ',' }).format();

      let xmxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx d where (d.sapshzt is null or (d.sapshzt  != 'E0001' and d.sapshzt  != 'E0002')) and  (d.dqwfk is null or CAST(d.hte AS DECIMAL(50,2)) <> CAST(d.dqyfk AS DECIMAL(50,2))) and d.is_deleted = '0' and d.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by d.gsdm asc , REGEXP_REPLACE(d.hth, '[^0-9]', '') desc LIMIT 600`);
      this.xmxxList = xmxxs;
      // let userId = fus.getUserId();
      // this.userId = userId;
    },
    queryHkls() {
      this.dqlsh.lshid = "";
      this.dqlsh.fkdwbm = "";
      this.dqlsh.name = "";
      this.skxxList = [];
      let fcs = this.changeFcs();
      let rkjtcs;
      if (this.isEmpty(this.search.fkdw)) {
        // var sql = "select * from rkjtc where (rkzt = '未认款' or rkzt = '部分认款' or (rkzt = '已认款' and (shbs <> 'X' or shbs is null))) and fkdwbm in (select khbm from account where is_deleted = '0' and khhkfzr = '0052023A0629C26G0oM2') and is_deleted = '0' order by gsdm , skrqcc desc";
        rkjtcs = fcs.cqlQuery("rkjtc", `select * from rkjtc r where r.id like '%${this.search.lsid}%' and (r.rkzt = '未认款' or r.rkzt = '部分认款' or (r.rkzt = '已认款' and ((r.shbs <> 'X' or r.shbs is null) or r.shbs is null))) and r.is_deleted = '0' and r.recordtype = '2023C52E69FE213s0l4p' and r.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by r.gsdm , r.skrqcc desc, r.name desc`);
      } else {
        rkjtcs = fcs.cqlQuery("rkjtc", `select * from rkjtc r where (r.fkdwmc like '%${this.search.fkdw}%' or r.fkdwbm like '%${this.search.fkdw}%') and r.id like '%${this.search.lsid}%' and (r.rkzt = '未认款' or r.rkzt = '部分认款' or (r.rkzt = '已认款' and (r.shbs <> 'X' or r.shbs is null))) and r.is_deleted = '0' and r.recordtype = '2023C52E69FE213s0l4p' and r.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by r.gsdm , r.skrqcc desc, r.name desc`);
      }
      this.hklsList = rkjtcs;
      this.totalSkje = currency(rkjtcs.reduce((sum, e) => sum + Number(e.skje || 0), 0), { precision: 2, symbol: '', separator: ',' }).format();
      this.search.lsid = "";
    },
    queryXmxx() {
      let fcs = this.changeFcs();
      this.xmxx.id = "";
      this.xmxx.xmh = "";
      this.xmxx.hth = "";
      this.lcbxxList = [];
      if (this.isEmpty(this.dqlsh.lshid)) {
        let xmxxs;
        if (this.isEmpty(this.search.ht)) {
          xmxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx d where (d.sapshzt is null or (d.sapshzt  != 'E0001' and d.sapshzt  != 'E0002')) and (d.dqwfk is null or CAST(d.hte AS DECIMAL(50,2)) <> CAST(d.dqyfk AS DECIMAL(50,2))) and d.is_deleted = '0' and d.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by d.gsdm asc , REGEXP_REPLACE(d.hth, '[^0-9]', '') desc LIMIT 600`);
        } else {
          xmxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx d where (d.sapshzt is null or (d.sapshzt  != 'E0001' and d.sapshzt  != 'E0002')) and  (d.dqwfk is null or CAST(d.hte AS DECIMAL(50,2)) <> CAST(d.dqyfk AS DECIMAL(50,2))) and (d.hth like '%${this.search.ht}%') and d.is_deleted = '0' and d.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by d.gsdm asc , REGEXP_REPLACE(d.hth, '[^0-9]', '') desc LIMIT 600`);
        }
        this.xmxxList = xmxxs;
      } else {
        if (this.isEmpty(this.dqlsh.fkdwbm)) {
          this.$message({
            message: "请检查回款流水数据",
            type: 'error',
          });
          return;
        }
        let xmxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx d where (d.sapshzt is null or (d.sapshzt  != 'E0001' and d.sapshzt  != 'E0002')) and  (d.dqwfk is null or CAST(d.hte AS DECIMAL(50,2)) <> CAST(d.dqyfk AS DECIMAL(50,2))) and d.jfbm ='${this.dqlsh.fkdwbm}' and (d.hth like '%${this.search.ht}%') and d.is_deleted = '0' and d.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by d.gsdm asc , REGEXP_REPLACE(d.hth, '[^0-9]', '') desc LIMIT 600`);
        this.xmxxList = xmxxs;
      }
      //将里程碑信息和认款信息置空
    },
    queryLcbxx() {
      let fcs = this.changeFcs();
      let ddxx = fcs.cqlQuery("ddrkxx", `select ddbh from ddrkxx where id = '${this.xmxx.id}'`);
      //let lcbxxs = fcs.cqlQuery("hh_hkjh", `select * from hh_hkjh where htbh = '${this.xmxx.hth}' and xmh = '${this.xmxx.xmh}' and is_deleted = '0' order by lcbxh`);
      // let lcbxxs = fcs.cqlQuery("lcbrkxx", `select a.hth,a.xmh,a.ddbh,a.lcbjd,a.lcbjhsj,a.lcbms,a.bz, a.currency,a.lcbxh,sum(a.rkje) as rkje,lcbbfb,(select sum(b.rkje) from lcbrkxx b where b.hth = a.hth and b.xmh = a.xmh and b.ddbh = a.ddbh and b.lcbxh <= a.lcbxh and b.is_deleted = '0'
      //                             ) as ljje from lcbrkxx a where a.is_deleted = '0' and a.hth = '${this.xmxx.hth}' and a.xmh = '${this.xmxx.xmh}' and a.ddbh = '${ddxx[0].ddbh}' group by a.hth,a.xmh,a.ddbh,a.lcbjd order by a.lcbxh `);
      let lcbxxs = fcs.cqlQuery("lcbrkxx", `select a.hth, a.xmh,a.ddbh,a.lcbjd,a.lcbjhsj,a.lcbms,a.bz,a.currency,a.lcbxh,a.rkje,a.lcbbfb,SUM(b.rkje) AS ljje from (SELECT hth,xmh,ddbh,lcbjd,lcbjhsj,lcbms,bz,currency,lcbxh,SUM(rkje) AS rkje,lcbbfb FROM lcbrkxx WHERE is_deleted = '0'
                                             AND hth = '${this.xmxx.hth}' AND xmh = '${this.xmxx.xmh}' AND ddbh = '${ddxx[0].ddbh}' GROUP BY hth, xmh, ddbh, lcbjd) a left JOIN lcbrkxx b ON b.hth = a.hth AND b.xmh = a.xmh AND b.ddbh = a.ddbh AND b.lcbxh <= a.lcbxh AND b.is_deleted = '0' group by a.hth, a.xmh, a.ddbh, a.lcbjd ORDER BY a.lcbxh `);
      let lcbceshi = fcs.cqlQuery("lcbrkxx", `select * from lcbrkxx where is_deleted = 0 and hth = '${this.xmxx.hth}' AND xmh = '${this.xmxx.xmh}' AND ddbh = '${ddxx[0].ddbh}'`);
      console.log(lcbceshi);
      return lcbxxs;
    },
    clickHkls(row) {
      let fcs = this.changeFcs();
      const selection = window.getSelection();
      let xmxxs;
      if (this.isEmpty(selection.toString())) {
        // 判断当前选中的合同是否为代付，代付只做选中操作
        let xmxxlist = this.xmxxList.filter(item => (this.xmxx.id == item.id))
        if (!this.isEmpty(this.xmxx.id) && xmxxlist[0].sfdf == "是") {
          if (row.id == this.dqlsh.lshid) {
            xmxxlist[0].dfdwmc = "";
            this.dqlsh.lshid = "";
            this.dqlsh.fkdwbm = "";
            this.dqlsh.name = "";
            this.skxxList = [];
          } else {
            xmxxlist[0].dfdwmc = row.fkdwmc;
            this.dqlsh.lshid = row.id;
            this.dqlsh.fkdwbm = row.fkdwbm;
            this.dqlsh.name = row.name;
            const skxx = [];
            skxx.push(row);
            this.skxxList = skxx;
            this.$set(this.skxxList[0], 'bcrkje', row.wrkje);
            // this.skxxList[0].bcrkje = JSON.parse(JSON.stringify(row.wrkje));
          }
        } else {
          this.xmxx.id = "";
          this.xmxx.xmh = "";
          this.xmxx.hth = "";
          this.lcbxxList = [];
          if (row.id == this.dqlsh.lshid) {
            this.dqlsh.lshid = "";
            this.dqlsh.fkdwbm = "";
            this.dqlsh.name = "";
            this.skxxList = [];
            xmxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx d where (d.sapshzt is null or (d.sapshzt  != 'E0001' and d.sapshzt  != 'E0002')) and  (d.dqwfk is null or CAST(d.hte AS DECIMAL(50,2)) <> CAST(d.dqyfk AS DECIMAL(50,2))) and d.is_deleted = '0' and d.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by d.gsdm asc , REGEXP_REPLACE(d.hth, '[^0-9]', '') desc LIMIT 600`);
            this.xmxxList = xmxxs;
          } else {
            if (this.isEmpty(row.fkdwbm)) {
              this.$message({
                message: "请检查回款流水数据",
                type: 'error',
              });
            } else {
              this.dqlsh.lshid = row.id;
              this.dqlsh.fkdwbm = row.fkdwbm;
              this.dqlsh.name = row.name;
              const skxx = [];
              skxx.push(row);
              this.skxxList = skxx;
              this.$set(this.skxxList[0], 'bcrkje', row.wrkje);
              // this.skxxList[0].bcrkje = JSON.parse(JSON.stringify(row.wrkje));
              let jfbh = row.fkdwbm;
              // 公司代码在这加
              xmxxs = fcs.cqlQuery("ddrkxx", `select * from ddrkxx d where (d.sapshzt is null or (d.sapshzt  != 'E0001' and d.sapshzt  != 'E0002')) and (d.dqwfk is null or CAST(d.hte AS DECIMAL(50,2)) <> CAST(d.dqyfk AS DECIMAL(50,2))) and d.jfbm ='${jfbh}' and d.is_deleted = '0' and d.gsdm in (select z.gsdm  from rkqxpzb z where z.is_deleted = 0 and z.ry = '${this.userId}' and z.lx = '认款') order by d.gsdm asc , REGEXP_REPLACE(d.hth, '[^0-9]', '') desc LIMIT 600`);
              this.xmxxList = xmxxs;
            }
          }
        }

      } else {
        return;
      }
    },
    clickXmxx(row, column) {
      if (column.label !== "代付证明文件" && column.label !== "下载" && column.label !== "删除" && column.label !== "上传") {
        const selection = window.getSelection();
        if (this.isEmpty(selection.toString())) {
          if (row.id == this.xmxx.id) {
            this.xmxx.id = "";
            this.xmxx.xmh = "";
            this.xmxx.hth = "";
            this.lcbxxList = [];
          } else {
            this.xmxx.id = row.id;
            this.xmxx.xmh = row.wbsbh;
            this.xmxx.hth = row.hth;
            this.lcbxxList = this.queryLcbxx();
          }
        } else { return; }
      } else {
        return;
      }

    },
    handleExitBcrkje(row) {
      if (currency(currency(Number(row.skje)).format({ separator: '' })).value < 0) {
        if (currency(currency(Number(row.bcrkje)).format({ separator: '' })).value - currency(currency(Number(row.wrkje)).format({ separator: '' })).value != 0) {
          this.errorMsg("负额流水的本次认款金额必须等于未认款金额");
          return;
        }
      } else {
        if (currency(currency(Number(row.bcrkje)).format({ separator: '' })).value > currency(currency(Number(row.wrkje)).format({ separator: '' })).value) {
          this.errorMsg("本次认款金额不得大于未认款金额");
          return;
        }
      }


      this.$set(row, 'isbcrkje', false);
    },
    submitRenkuan() {
      // this.autoRefreshPage();
      if (this.isEmpty(this.userInfo.username) || this.isEmpty(this.userInfo.gh)) {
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

      if (this.isEmpty(this.skxxList)) {
        this.errorMsg("请先选择回款流水");
        return;
      }
      if (this.skxxList[0].isbcrkje || currency(currency(Number(this.skxxList[0].bcrkje)).format({ separator: '' })).value == 0 || this.isEmpty(this.skxxList[0].bcrkje)) {
        this.errorMsg("请先确定本次认款金额");
        return;
      }

      var xmxxWrk = fcs.cqlQuery("ddrkxx", `select * from ddrkxx where id = '${this.xmxx.id}' and is_deleted = '0'`);

      if (xmxxWrk.length == 0 || Number(this.skxxList[0].gsdm) != Number(xmxxWrk[0].gsdm)) {
        this.errorMsg("回款流水的公司代码与订单的公司代码不匹配");
        return;
      }

      if (xmxxWrk[0].htbz != this.skxxList[0].bzcc) {
        this.errorMsg("合同币种与流水币种不一致");
        return;
      }
      if (currency(Number(this.skxxList[0].skje)).multiply(Number(xmxxWrk[0].hte)) < 0) {
        this.errorMsg("负额流水只能认负额合同");
        return;
      }

      if (currency(Number(this.skxxList[0].skje)).multiply(Number(this.skxxList[0].bcrkje)) < 0) {
        this.errorMsg("本次认款金额应与流水收款金额保持一致");
        return;
      }

      if (this.isEmpty(xmxxWrk[0].dqwfk)) {
        if (Math.abs(currency(currency(Number(this.skxxList[0].bcrkje)).format({ separator: '' })).value) > Math.abs(currency(currency(Number(xmxxWrk[0].hte)).format({ separator: '' })).value)) {
          this.errorMsg("本次认款金额不能大于项目的当前未收款金额！");
          return;
        }
      } else {
        if (Math.abs(currency(currency(Number(this.skxxList[0].bcrkje)).format({ separator: '' })).value) > Math.abs(currency(currency(Number(xmxxWrk[0].dqwfk)).format({ separator: '' })).value)) {
          this.errorMsg("本次认款金额不能大于项目的当前未收款金额！");
          return;
        }
      }

      var htlx = xmxxWrk[0].hth.slice(2, 3);
      var pxht = xmxxWrk[0].wbsbh;
      console.log("LX---" + htlx);
      switch (htlx) {
        case 'S':
          this.renkuanBydd()
          break;
        case 'E':
          this.renkuanBylcb();
          break;
        case 'M':
          if (pxht == 'P1-140099') {
            this.renkuanBydd();
          } else {
            this.renkuanBylcb();
          }
          break;
        case 'G':
          this.renkuanBylcb();
          break;
        default:
          this.errorMsg("合同类型错误");
          return;
        // this.renkuanBylcb();
      }


      // if (xmxxWrk[0].hth.slice(0, 3) == 'BHS' || xmxxWrk[0].hth.slice(0, 3) == 'LHS') {
      //   return;
      // } else {
      //   if (this.isEmpty(this.lcbxxList)) {
      //     this.errorMsg("请选择正确的合同！");
      //     return;
      //   }

      //   var lcbrkList = [];
      //   lcbrkList = fcs.cqlQuery("lcbrkxx", `select * from lcbrkxx where CAST(rkje AS UNSIGNED) <> CAST(yrkje AS UNSIGNED) and is_deleted = '0' and hth = '${this.xmxx.hth}' and xmh = '${this.xmxx.xmh}' and ddbh = '${xmxxWrk[0].ddbh}' order by lcbxh,rkje + 0 asc`);

      //   var bcrkje = this.skxxList[0].bcrkje;
      //   var length = lcbrkList.length;
      //   // var ddbh = xmxxWrk[0].ddbh;
      //   if (length > 0) {
      //     for (let i = 0; i < length; i++) {
      //       const lcbrkxx = lcbrkList[i];

      //       if (Math.abs(Number(lcbrkxx.rkje)) <= Math.abs(Number(bcrkje)) && Number(bcrkje) != 0) {
      //         lcbrkxx.wrkje = 0;
      //         lcbrkxx.yrkje = Number(lcbrkxx.rkje);
      //         // lcbrkxx.yrkje = currency(lcbrkxx.yrkje).add(lcbrkxx.wrkje).value;
      //         // lcbrkxx.wrkje = 0;
      //         // 更新
      //         let update = { id: lcbrkxx.id, wrkje: lcbrkxx.wrkje, yrkje: lcbrkxx.yrkje, rksj: this.dateFormat("yyyy-MM-dd HH:mm:ss", new Date().toLocaleString()), rkbh: this.dqlsh.name };
      //         let resultUpdate = fcs.update("lcbrkxx", [update]);
      //         if (!resultUpdate.result) {
      //           this.errorMsg("认款失败，请联系管理员");
      //           return;
      //         }
      //         bcrkje = currency(bcrkje).subtract(lcbrkxx.rkje).value;
      //       } else if (Number(bcrkje) != 0) {

      //         var newrkje = currency(lcbrkxx.wrkje).subtract(bcrkje).value;
      //         // console.log("里程碑未认款金额"+lcbrkxx.wrkje);
      //         // console.log("11111+______" + newrkje);
      //         lcbrkxx.rkje = currency(lcbrkxx.yrkje).add(bcrkje).value;
      //         lcbrkxx.wrkje = '0';
      //         lcbrkxx.yrkje = currency(lcbrkxx.yrkje).add(bcrkje).value;
      //         // 插入一条拆分的数据
      //         let insert = { lastmodifybyid: this.userId, lcbjd: lcbrkxx.lcbjd, lcbxh: lcbrkxx.lcbxh, lcbms: lcbrkxx.lcbms, hth: lcbrkxx.hth, xmh: lcbrkxx.xmh, lcbjdje: lcbrkxx.lcbjdje, rkje: newrkje, bz: lcbrkxx.bz, lcbjhsj: lcbrkxx.lcbjhsj, lcbbfb: lcbrkxx.lcbbfb, currency: lcbrkxx.currency, yrkje: 0, wrkje: newrkje, ddbh: lcbrkxx.ddbh };
      //         let resultInsert = fcs.insert("lcbrkxx", insert);
      //         if (!resultInsert.result) {
      //           this.errorMsg("拆分里程碑失败，请联系管理员");
      //           return;
      //         }
      //         // lcbrkxx.yrkje = currency(lcbrkxx.yrkje).add(bcrkje).value;
      //         // lcbrkxx.wrkje = currency(lcbrkxx.wrkje).subtract(bcrkje).value;
      //         let update = { id: lcbrkxx.id, rkje: lcbrkxx.rkje, wrkje: lcbrkxx.wrkje, yrkje: lcbrkxx.yrkje, rksj: this.dateFormat("yyyy-MM-dd HH:mm:ss", new Date().toLocaleString()), rkbh: this.dqlsh.name };
      //         let resultUpdate = fcs.update("lcbrkxx", [update]);
      //         if (!resultUpdate.result) {
      //           this.errorMsg("认款失败，请联系管理员");
      //           return;
      //         }
      //         bcrkje = '0';
      //         break;
      //       }
      //     }

      //     //console.log("本次认款金额前：" + this.skxxList[0].bcrkje);
      //     // console.log("本次认款金额后" + bcrkje);
      //     var sjrkje = currency(this.skxxList[0].bcrkje).subtract(bcrkje).value;
      //     //  console.log("本次实际认款金额：" + sjrkje);
      //     //认合同
      //     // 更新页面上展示表里已收款和未收款；向后台认款表中插入数据一条数据（有本次认款金额）
      //     // 审核不通过时，更新页面上的已收款和未收款，删除该条认款记录，通过该条记录的流水号将里程碑认款信息的的流水号置空，已认款金额置空
      //     let xmxxlist = this.xmxxList.filter(item => (this.xmxx.id == item.id))
      //     var dqyfk;
      //     var dqwfk;
      //     if (this.isEmpty(xmxxlist[0].dqyfk) && this.isEmpty(xmxxlist[0].dqwfk)) {
      //       dqyfk = sjrkje;
      //       dqwfk = currency(xmxxlist[0].hte).subtract(sjrkje).value;
      //     } else {
      //       dqyfk = currency(xmxxlist[0].dqyfk).add(sjrkje).value;
      //       dqwfk = currency(xmxxlist[0].dqwfk).subtract(sjrkje).value;
      //     }
      //     let updateDdxx = { id: this.xmxx.id, dqyfk: dqyfk, dqwfk: dqwfk };
      //     let resultDdxx = fcs.update("ddrkxx", [updateDdxx]);
      //     if (!resultDdxx.result) {
      //       this.errorMsg("更新订单信息失败，请联系管理员");
      //       return;
      //     }

      //     var insertXmrkxx = {};
      //     JSON.parse(JSON.stringify(xmxxlist[0]));
      //     insertXmrkxx.dqyfk = 0;
      //     let yshXmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${xmxxlist[0].hth}' and wbsbh = '${xmxxlist[0].wbsbh}' and ddbh = '${xmxxlist[0].ddbh}' and zt = '已审核' and is_deleted = '0'`);
      //     for (let x = 0; x < yshXmxx.length; x++) {
      //       const yshXm = yshXmxx[x];
      //       insertXmrkxx.dqyfk = currency(yshXm.rkje).add(insertXmrkxx.dqyfk).value;
      //     }
      //     // insertXmrkxx.dqwfk = dqwfk;
      //     insertXmrkxx.rkje = sjrkje;
      //     insertXmrkxx.rkbh = this.dqlsh.name;
      //     insertXmrkxx.hkzrrxm = xmxxlist[0].hkzrrxm;
      //     insertXmrkxx.hkzrrgh = xmxxlist[0].hkzrrgh;
      //     insertXmrkxx.gsdm = xmxxlist[0].gsdm;
      //     insertXmrkxx.qdr = xmxxlist[0].qdr;
      //     insertXmrkxx.jfbm = xmxxlist[0].jfbm;
      //     insertXmrkxx.hth = xmxxlist[0].hth;
      //     insertXmrkxx.hte = xmxxlist[0].hte;
      //     insertXmrkxx.xszz = xmxxlist[0].xszz;
      //     insertXmrkxx.fjid = xmxxlist[0].fjid;
      //     insertXmrkxx.htbz = xmxxlist[0].htbz;
      //     insertXmrkxx.ddbh = xmxxlist[0].ddbh;
      //     if (xmxxlist[0].sfdf == "是") {
      //       insertXmrkxx.sfdf = xmxxlist[0].sfdf;
      //       insertXmrkxx.dfwjid = xmxxlist[0].dfwjid;
      //       insertXmrkxx.dfwjmc = xmxxlist[0].dfwjmc;
      //       insertXmrkxx.dfdw = xmxxlist[0].dfdwmc;
      //     }
      //     insertXmrkxx.ddlx = xmxxlist[0].ddlx;
      //     insertXmrkxx.htmc = xmxxlist[0].htmc;
      //     insertXmrkxx.qdrq = this.dateFormat("yyyy-MM-dd", xmxxlist[0].qdrq);
      //     insertXmrkxx.wbsbh = xmxxlist[0].wbsbh;
      //     insertXmrkxx.jfmc = xmxxlist[0].jfmc;
      //     insertXmrkxx.zt = "已提交";
      //     insertXmrkxx.rkdje = this.skxxList[0].skje;
      //     insertXmrkxx.rkrbm = this.userInfo.gh;
      //     insertXmrkxx.rkrxm = this.userInfo.username;
      //     insertXmrkxx.fkdwbm = this.skxxList[0].fkdwbm;
      //     insertXmrkxx.fkdwmc = this.skxxList[0].fkdwmc;
      //     insertXmrkxx.lsddwrkje = xmxxlist[0].lsddwrkje;
      //     if (this.isEmpty(xmxxlist[0].gsmc)) {
      //       insertXmrkxx.gsmc = "";
      //     } else {
      //       insertXmrkxx.gsmc = xmxxlist[0].gsmc;
      //     }
      //     insertXmrkxx.skfs = this.skxxList[0].skfs;
      //     let resultXmrkxx = fcs.insert("hhxmxx", insertXmrkxx);
      //     if (!resultXmrkxx.result) {
      //       this.errorMsg("订单信息认款失败，请联系管理员");
      //       return;
      //     }

      //     //认合同

      //     this.skxxList[0].wrkje = currency(this.skxxList[0].wrkje).subtract(sjrkje).value;
      //     this.skxxList[0].yrkje = currency(this.skxxList[0].yrkje).add(sjrkje).value;
      //     this.skxxList[0].bcrkje = bcrkje;
      //     var rkzt = "";
      //     var wqrkzt = "";
      //     if (Number(this.skxxList[0].skje) == Number(this.skxxList[0].yrkje)) {
      //       rkzt = "已认款";
      //       wqrkzt = "X";
      //     } else if (Number(this.skxxList[0].yrkje) == Number(0)) {
      //       rkzt = "未认款";
      //     } else {
      //       rkzt = "部分认款";
      //     }
      //     // 更新回款流水
      //     let updateHkls = { id: this.dqlsh.lshid, yrkje: this.skxxList[0].yrkje, wrkje: this.skxxList[0].wrkje, rkzt: rkzt, wqrkzt: wqrkzt, qxwcrk: "" };
      //     let resultHkls = fcs.update("rkjtc", [updateHkls]);
      //     if (!resultHkls.result) {
      //       this.errorMsg("更新回款流水失败，请联系管理员");
      //       return;
      //     }
      //     this.search.fkdw = this.dqlsh.fkdwbm;
      //     this.search.ht = this.xmxx.hth;
      //     this.search.lsid = this.dqlsh.lshid;
      //     this.queryHkls();
      //     this.queryXmxx();
      //     this.successMsg("提交认款成功！");
      //   } else {
      //     this.errorMsg("无里程碑认款信息，请联系管理员");
      //     return;
      //   }
      // }

    },

    renkuanBylcb() {
      let fcs = this.changeFcs();
      var xmxxWrk = fcs.cqlQuery("ddrkxx", `select * from ddrkxx where id = '${this.xmxx.id}' and is_deleted = '0'`);

      if (this.isEmpty(this.lcbxxList)) {
        this.errorMsg("请选择正确的合同！");
        return;
      }

      var lcbrkList = [];
      lcbrkList = fcs.cqlQuery("lcbrkxx", `select * from lcbrkxx where rkje + 0 <> yrkje + 0 and is_deleted = '0' and hth = '${this.xmxx.hth}' and xmh = '${this.xmxx.xmh}' and ddbh = '${xmxxWrk[0].ddbh}' order by lcbxh,wrkje + 0 asc`);
      // console.log(lcbrkList);
      var bcrkje = this.skxxList[0].bcrkje;
      var length = lcbrkList.length;
      // var ddbh = xmxxWrk[0].ddbh;
      if (length > 0) {
        for (let i = 0; i < length; i++) {
          const lcbrkxx = lcbrkList[i];

          if (Math.abs(currency(currency(Number(lcbrkxx.wrkje)).format({ separator: '' })).value) <= Math.abs(currency(currency(Number(bcrkje)).format({ separator: '' })).value) && currency(currency(Number(bcrkje)).format({ separator: '' })).value != 0) {
            // var lcbbcrkje = currency(currency(Number(lcbrkxx.wrkje).toFixed(2)).format({ separator: '' })).value;
            var lcbbcrkje = lcbrkxx.wrkje;
            lcbrkxx.wrkje = 0;
            // lcbrkxx.yrkje = currency(currency(Number(lcbrkxx.rkje).toFixed(2)).format({ separator: '' })).value
            lcbrkxx.yrkje = lcbrkxx.rkje;
            // lcbrkxx.yrkje = currency(lcbrkxx.yrkje).add(lcbrkxx.wrkje).value;
            // lcbrkxx.wrkje = 0;
            // 更新
            console.log(lcbrkxx.id + ": 已认款" + lcbrkxx.yrkje + "---未认款" + lcbrkxx.wrkje + "---本次认款金额" + lcbbcrkje);
            let update = { id: lcbrkxx.id, wrkje: lcbrkxx.wrkje + "", yrkje: lcbrkxx.yrkje + "", rksj: this.dateFormat("yyyy-MM-dd HH:mm:ss", new Date().toLocaleString()), rkbh: this.dqlsh.name, lcbbcrkje: lcbbcrkje };
            let resultUpdate = fcs.update("lcbrkxx", [update]);
            if (!resultUpdate.result) {
              this.errorMsg("认款失败，请联系管理员");
              return;
            }
            bcrkje = currency(bcrkje).subtract(lcbbcrkje).value;
          } else if (currency(currency(Number(bcrkje)).format({ separator: '' })).value != 0) {
            var oldlcbbcrkje = currency(currency(Number(bcrkje).toFixed(2)).format({ separator: '' })).value;
            var newrkje = currency(lcbrkxx.wrkje).subtract(bcrkje).value;
            // console.log("里程碑未认款金额"+lcbrkxx.wrkje);
            // console.log("11111+______" + newrkje);
            lcbrkxx.rkje = currency(lcbrkxx.yrkje).add(bcrkje).value;
            lcbrkxx.wrkje = '0';
            lcbrkxx.yrkje = currency(lcbrkxx.yrkje).add(bcrkje).value;
            // 插入一条拆分的数据
            console.log("插入----" + "---未认款、认款金额" + newrkje);
            let insert = { lastmodifybyid: this.userId, lcbjd: lcbrkxx.lcbjd, lcbxh: lcbrkxx.lcbxh, lcbms: lcbrkxx.lcbms, hth: lcbrkxx.hth, xmh: lcbrkxx.xmh, lcbjdje: lcbrkxx.lcbjdje, rkje: newrkje + "", bz: lcbrkxx.bz, lcbjhsj: lcbrkxx.lcbjhsj, lcbbfb: lcbrkxx.lcbbfb, currency: lcbrkxx.currency, yrkje: 0, wrkje: newrkje + "", ddbh: lcbrkxx.ddbh, lcbbcrkje: 0 };
            let resultInsert = fcs.insert("lcbrkxx", insert);
            if (!resultInsert.result) {
              this.errorMsg("拆分里程碑失败，请联系管理员");
              return;
            }
            // lcbrkxx.yrkje = currency(lcbrkxx.yrkje).add(bcrkje).value;
            // lcbrkxx.wrkje = currency(lcbrkxx.wrkje).subtract(bcrkje).value;
            let update = { id: lcbrkxx.id, rkje: lcbrkxx.rkje + "", wrkje: lcbrkxx.wrkje + "", yrkje: lcbrkxx.yrkje + "", rksj: this.dateFormat("yyyy-MM-dd HH:mm:ss", new Date().toLocaleString()), rkbh: this.dqlsh.name, lcbbcrkje: oldlcbbcrkje + "" };
            let resultUpdate = fcs.update("lcbrkxx", [update]);
            if (!resultUpdate.result) {
              this.errorMsg("认款失败，请联系管理员");
              return;
            }
            bcrkje = '0';
            break;
          }
        }

        console.log("本次认款金额前：" + this.skxxList[0].bcrkje);
        console.log("本次认款金额后" + bcrkje);
        var sjrkje = currency(this.skxxList[0].bcrkje).subtract(bcrkje).value;
        console.log("本次实际认款金额：" + sjrkje);
        //认合同
        // 更新页面上展示表里已收款和未收款；向后台认款表中插入数据一条数据（有本次认款金额）
        // 审核不通过时，更新页面上的已收款和未收款，删除该条认款记录，通过该条记录的流水号将里程碑认款信息的的流水号置空，已认款金额置空
        let xmxxlist = this.xmxxList.filter(item => (this.xmxx.id == item.id))
        var dqyfk;
        var dqwfk;
        if (this.isEmpty(xmxxlist[0].dqyfk) && this.isEmpty(xmxxlist[0].dqwfk)) {
          dqyfk = sjrkje;
          dqwfk = currency(xmxxlist[0].hte).subtract(sjrkje).value;
        } else {
          console.log("认款前订单已认款：" + Number(xmxxlist[0].dqyfk) + "|" + xmxxlist[0].dqyfk);
          console.log("认款前订单未认款：" + Number(xmxxlist[0].dqwfk) + "|" + xmxxlist[0].dqwfk);
          console.log("本次认款金额：" + Number(xmxxlist[0].sjrkje) + "|" + xmxxlist[0].sjrkje);
          dqyfk = currency(xmxxlist[0].dqyfk).add(sjrkje).value;
          dqwfk = currency(xmxxlist[0].dqwfk).subtract(sjrkje).value;

          // dqyfk = currency(Number(xmxxlist[0].dqyfk)).add(Number(sjrkje)).value;
          // dqwfk = currency(Number(xmxxlist[0].dqwfk)).subtract(Number(sjrkje)).value;
        }
        console.log("订单已认款：" + dqyfk + "====订单未认款：" + dqwfk);
        let updateDdxx = { id: this.xmxx.id, dqyfk: dqyfk + "", dqwfk: dqwfk + "" };
        let resultDdxx = fcs.update("ddrkxx", [updateDdxx]);
        if (!resultDdxx.result) {
          this.errorMsg("更新订单信息失败，请联系管理员");
          return;
        }

        var insertXmrkxx = {};
        JSON.parse(JSON.stringify(xmxxlist[0]));
        insertXmrkxx.dqyfk = 0;
        let yshXmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${xmxxlist[0].hth}' and wbsbh = '${xmxxlist[0].wbsbh}' and ddbh = '${xmxxlist[0].ddbh}' and zt = '已审核' and is_deleted = '0'`);
        for (let x = 0; x < yshXmxx.length; x++) {
          const yshXm = yshXmxx[x];
          insertXmrkxx.dqyfk = currency(yshXm.rkje).add(insertXmrkxx.dqyfk).value;
        }
        // insertXmrkxx.dqwfk = dqwfk;
        console.log("审核信息里的本次认款金额：" + sjrkje + "|==" + String(sjrkje));
        insertXmrkxx.rkje = sjrkje + "";
        insertXmrkxx.rkbh = this.dqlsh.name;
        insertXmrkxx.hkzrrxm = xmxxlist[0].hkzrrxm;
        insertXmrkxx.hkzrrgh = xmxxlist[0].hkzrrgh;
        if(!this.isEmpty(xmxxlist[0].hkzrrgh)){
          let employ = fcs.cqlQuery("ccuser",`select * from ccuser where is_deleted = 0 and employeenum = '${xmxxlist[0].hkzrrgh}'`);
          if(employ.length > 0){
            insertXmrkxx.hkfzrbmbm = employ[0].department;
            insertXmrkxx.hkfzrbmms = employ[0].bmmc;
            insertXmrkxx.ownerid = employ[0].id;
          }
        }

        insertXmrkxx.gsdm = xmxxlist[0].gsdm;
        insertXmrkxx.qdr = xmxxlist[0].qdr;
        insertXmrkxx.jfbm = xmxxlist[0].jfbm;
        insertXmrkxx.hth = xmxxlist[0].hth;
        insertXmrkxx.hte = xmxxlist[0].hte;
        insertXmrkxx.xszz = xmxxlist[0].xszz;
        insertXmrkxx.fjid = xmxxlist[0].fjid;
        insertXmrkxx.htbz = xmxxlist[0].htbz;
        insertXmrkxx.ddbh = xmxxlist[0].ddbh;
        if (xmxxlist[0].sfdf == "是") {
          insertXmrkxx.sfdf = xmxxlist[0].sfdf;
          insertXmrkxx.dfwjid = xmxxlist[0].dfwjid;
          insertXmrkxx.dfwjmc = xmxxlist[0].dfwjmc;
          insertXmrkxx.dfdw = xmxxlist[0].dfdwmc;
        }
        insertXmrkxx.ddlx = xmxxlist[0].ddlx;
        insertXmrkxx.htmc = xmxxlist[0].htmc;
        insertXmrkxx.qdrq = this.dateFormat("yyyy-MM-dd", xmxxlist[0].qdrq);
        if (this.isEmpty(xmxxlist[0].wbsbh)) {
          insertXmrkxx.wbsbh = "";
        } else {
          insertXmrkxx.wbsbh = xmxxlist[0].wbsbh;
        }

        insertXmrkxx.jfmc = xmxxlist[0].jfmc;
        insertXmrkxx.zt = "已提交";
        insertXmrkxx.rkdje = this.skxxList[0].skje;
        insertXmrkxx.rkrbm = this.userInfo.gh;
        insertXmrkxx.rkrxm = this.userInfo.username;
        insertXmrkxx.fkdwbm = this.skxxList[0].fkdwbm;
        insertXmrkxx.fkdwmc = this.skxxList[0].fkdwmc;
        insertXmrkxx.lsddwrkje = xmxxlist[0].lsddwrkje;
        if (this.isEmpty(xmxxlist[0].gsmc)) {
          insertXmrkxx.gsmc = "";
        } else {
          insertXmrkxx.gsmc = xmxxlist[0].gsmc;
        }
        insertXmrkxx.skfs = this.skxxList[0].skfs;
        // debugger;
        let resultXmrkxx = fcs.insert("hhxmxx", insertXmrkxx);
        if (!resultXmrkxx.result) {
          this.errorMsg("订单信息认款失败，请联系管理员");
          return;
        }

        //认合同
        console.log("流水认款前未认款金额：" + this.skxxList[0].wrkje);
        console.log("流水认款前已认款金额：" + this.skxxList[0].yrkje);
        console.log("本次实际认款金额：" + sjrkje);
        this.skxxList[0].wrkje = currency(this.skxxList[0].wrkje).subtract(sjrkje).value;
        this.skxxList[0].yrkje = currency(this.skxxList[0].yrkje).add(sjrkje).value;
        this.skxxList[0].bcrkje = bcrkje;

        var rkzt = "";
        var wqrkzt = "";
        if (Number(this.skxxList[0].skje) == Number(this.skxxList[0].yrkje)) {
          rkzt = "已认款";
          wqrkzt = "X";
        } else if (Number(this.skxxList[0].yrkje) == 0) {
          rkzt = "未认款";
        } else {
          rkzt = "部分认款";
        }
        // 更新回款流水
        console.log("流水认款后未认款金额：" + this.skxxList[0].wrkje);
        console.log("流水认款后已认款金额：" + this.skxxList[0].yrkje);
        let updateHkls = { id: this.dqlsh.lshid, yrkje: this.skxxList[0].yrkje + "", wrkje: this.skxxList[0].wrkje + "", rkzt: rkzt, wqrkzt: wqrkzt, qxwcrk: "" };
        let resultHkls = fcs.update("rkjtc", [updateHkls]);
        if (!resultHkls.result) {
          this.errorMsg("更新回款流水失败，请联系管理员");
          return;
        }
        this.search.fkdw = this.dqlsh.fkdwbm;
        this.search.ht = this.xmxx.hth;
        this.search.lsid = this.dqlsh.lshid;
        // 更新项目作业的回款比例以及项目总回款比例
        // if (!this.isEmpty(xmxxlist[0].wbsbh)) {
        //   this.updateXmzy(xmxxlist[0].wbsbh);
        // }
        this.queryHkls();
        this.queryXmxx();
        this.successMsg("提交认款成功！");
      } else {
        this.errorMsg("无里程碑认款信息，请联系管理员");
        return;
      }

    },

    renkuanBydd() {
      let fcs = this.changeFcs();

      if (!this.isEmpty(this.lcbxxList)) {
        this.errorMsg("数据错误，该订单不能存在里程碑信息");
        return;
      }
      var bcrkje = this.skxxList[0].bcrkje;

      var sjrkje = currency(currency(Number(this.skxxList[0].bcrkje)).format({ separator: '' })).value;
      //认合同
      // 更新页面上展示表里已收款和未收款；向后台认款表中插入数据一条数据（有本次认款金额）
      // 审核不通过时，更新页面上的已收款和未收款，删除该条认款记录，通过该条记录的流水号将里程碑认款信息的的流水号置空，已认款金额置空
      let xmxxlist = this.xmxxList.filter(item => (this.xmxx.id == item.id));
      var dqyfk;
      var dqwfk;
      if (this.isEmpty(xmxxlist[0].dqyfk) && this.isEmpty(xmxxlist[0].dqwfk)) {
        dqyfk = sjrkje;
        dqwfk = currency(xmxxlist[0].hte).subtract(sjrkje).value;
      } else {
        dqyfk = currency(xmxxlist[0].dqyfk).add(sjrkje).value;
        dqwfk = currency(xmxxlist[0].dqwfk).subtract(sjrkje).value;
      }
      let updateDdxx = { id: this.xmxx.id, dqyfk: dqyfk + "", dqwfk: dqwfk + "" };
      let resultDdxx = fcs.update("ddrkxx", [updateDdxx]);
      if (!resultDdxx.result) {
        this.errorMsg("更新订单信息失败，请联系管理员");
        return;
      }

      var insertXmrkxx = {};
      JSON.parse(JSON.stringify(xmxxlist[0]));
      insertXmrkxx.dqyfk = 0;
      let yshXmxx;
      if (this.isEmpty(xmxxlist[0].wbsbh)) {
        yshXmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${xmxxlist[0].hth}' and ddbh = '${xmxxlist[0].ddbh}' and zt = '已审核' and is_deleted = '0'`);
      } else {
        yshXmxx = fcs.cqlQuery("hhxmxx", `select * from hhxmxx where hth = '${xmxxlist[0].hth}' and wbsbh = '${xmxxlist[0].wbsbh}' and ddbh = '${xmxxlist[0].ddbh}' and zt = '已审核' and is_deleted = '0'`);
      }
      for (let x = 0; x < yshXmxx.length; x++) {
        const yshXm = yshXmxx[x];
        insertXmrkxx.dqyfk = currency(yshXm.rkje).add(insertXmrkxx.dqyfk).value;
      }
      insertXmrkxx.rkje = sjrkje + "";
      insertXmrkxx.rkbh = this.dqlsh.name;
      insertXmrkxx.hkzrrxm = xmxxlist[0].hkzrrxm;
      insertXmrkxx.hkzrrgh = xmxxlist[0].hkzrrgh;
      if(!this.isEmpty(xmxxlist[0].hkzrrgh)){
        let employ = fcs.cqlQuery("ccuser",`select * from ccuser where is_deleted = 0 and employeenum = '${xmxxlist[0].hkzrrgh}'`);
        if(employ.length > 0){
          insertXmrkxx.hkfzrbmbm = employ[0].department;
          insertXmrkxx.hkfzrbmms = employ[0].bmmc;
          insertXmrkxx.ownerid = employ[0].id;
          let deptInfo = fcs.cqlQuery("hhsprpzb",`select * from hhsprpzb where bmbm = '${employ[0].department}' and is_deleted = 0`);
          if(deptInfo.length > 0){
            insertXmrkxx.hkyjbmbm = deptInfo[0].bmbm1;
            insertXmrkxx.hkyjbmms = deptInfo[0].bmms1;
            insertXmrkxx.hkejbmbm = deptInfo[0].bmbm;
            insertXmrkxx.hkejbmms = deptInfo[0].bmms;
          }else{
            insertXmrkxx.hkyjbmbm = employ[0].department;
            insertXmrkxx.hkyjbmms = employ[0].bmmc;
          }
        }
        
      }
      insertXmrkxx.gsdm = xmxxlist[0].gsdm;
      insertXmrkxx.qdr = xmxxlist[0].qdr;
      insertXmrkxx.jfbm = xmxxlist[0].jfbm;
      insertXmrkxx.hth = xmxxlist[0].hth;
      insertXmrkxx.hte = xmxxlist[0].hte;
      insertXmrkxx.xszz = xmxxlist[0].xszz;
      insertXmrkxx.fjid = xmxxlist[0].fjid;
      insertXmrkxx.htbz = xmxxlist[0].htbz;
      insertXmrkxx.ddbh = xmxxlist[0].ddbh;
      if (xmxxlist[0].sfdf == "是") {
        insertXmrkxx.sfdf = xmxxlist[0].sfdf;
        insertXmrkxx.dfwjid = xmxxlist[0].dfwjid;
        insertXmrkxx.dfwjmc = xmxxlist[0].dfwjmc;
        insertXmrkxx.dfdw = xmxxlist[0].dfdwmc;
      }
      insertXmrkxx.ddlx = xmxxlist[0].ddlx;
      insertXmrkxx.htmc = xmxxlist[0].htmc;
      insertXmrkxx.qdrq = this.dateFormat("yyyy-MM-dd", xmxxlist[0].qdrq);
      if (this.isEmpty(xmxxlist[0].wbsbh)) {
        insertXmrkxx.wbsbh = "";
      } else {
        insertXmrkxx.wbsbh = xmxxlist[0].wbsbh;
      }
      insertXmrkxx.jfmc = xmxxlist[0].jfmc;
      insertXmrkxx.zt = "已提交";
      insertXmrkxx.rkdje = this.skxxList[0].skje;
      insertXmrkxx.rkrbm = this.userInfo.gh;
      insertXmrkxx.rkrxm = this.userInfo.username;
      insertXmrkxx.fkdwbm = this.skxxList[0].fkdwbm;
      insertXmrkxx.fkdwmc = this.skxxList[0].fkdwmc;
      insertXmrkxx.lsddwrkje = xmxxlist[0].lsddwrkje;
      if (this.isEmpty(xmxxlist[0].gsmc)) {
        insertXmrkxx.gsmc = "";
      } else {
        insertXmrkxx.gsmc = xmxxlist[0].gsmc;
      }
      insertXmrkxx.skfs = this.skxxList[0].skfs;
      let resultXmrkxx = fcs.insert("hhxmxx", insertXmrkxx);
      if (!resultXmrkxx.result) {
        this.errorMsg("订单信息认款失败，请联系管理员");
        return;
      }

      //认合同

      this.skxxList[0].wrkje = currency(this.skxxList[0].wrkje).subtract(sjrkje).value;
      this.skxxList[0].yrkje = currency(this.skxxList[0].yrkje).add(sjrkje).value;
      this.skxxList[0].bcrkje = bcrkje;
      var rkzt = "";
      var wqrkzt = "";
      if (currency(currency(Number(this.skxxList[0].skje)).format({ separator: '' })).value == currency(currency(Number(this.skxxList[0].yrkje)).format({ separator: '' })).value) {
        rkzt = "已认款";
        wqrkzt = "X";
      } else if (currency(currency(Number(this.skxxList[0].yrkje)).format({ separator: '' })).value == Number(0)) {
        rkzt = "未认款";
      } else {
        rkzt = "部分认款";
      }
      // 更新回款流水
      let updateHkls = { id: this.dqlsh.lshid, yrkje: this.skxxList[0].yrkje + "", wrkje: this.skxxList[0].wrkje + "", rkzt: rkzt, wqrkzt: wqrkzt, qxwcrk: "" };
      let resultHkls = fcs.update("rkjtc", [updateHkls]);
      if (!resultHkls.result) {
        this.errorMsg("更新回款流水失败，请联系管理员");
        return;
      }
      this.search.fkdw = this.dqlsh.fkdwbm;
      this.search.ht = this.xmxx.hth;
      this.search.lsid = this.dqlsh.lshid;
      // 更新项目作业的回款比例以及项目的总回款比例
      // if (!this.isEmpty(xmxxlist[0].wbsbh)) {
      //   this.updateXmzy(xmxxlist[0].wbsbh);
      // }
      this.queryHkls();
      this.queryXmxx();
      this.successMsg("提交认款成功！");
    },

    updateXmzy(xmh) {
      // console.log("执行了更新");
      let fcs = this.changeFcs();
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
    },
    exportHkls() {
      this.$confirm("确定要导出文件到Excel?", "导出提示", {
        //这里是加一个导出提示，根据个人喜好，可加可不加   
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "info",
      }).then(() => {
        setTimeout(() => {
          var xlsxParam = { raw: true }  // 导出的内容只做解析，不进行格式转换
          let tables = document.getElementById('hlshTable');   //这里是绑定元素，输入你要导出的table表格的id
          let table_book = XLSX.utils.table_to_book(tables, xlsxParam);
          const table_write = XLSX.write(table_book, {
            bookType: "xlsx",
            bookSST: true,
            type: "array",
          });
          try {
            FileSaver.saveAs(
              new Blob([table_write], { type: "application/octet-stream" }), `回款流水.xlsx`   //这里是文件名
            );
          } catch (e) {
            if (typeof console !== "undefined") console.log(e, table_write);
          }
          return table_write;
        }, 1000)
      })
    },
    exportXmxx() {
      this.$confirm("确定要导出文件到Excel?", "导出提示", {
        //这里是加一个导出提示，根据个人喜好，可加可不加   
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "info",
      }).then(() => {
        setTimeout(() => {
          var xlsxParam = { raw: true }  // 导出的内容只做解析，不进行格式转换
          let tables = document.getElementById('xmxxTable');   //这里是绑定元素，输入你要导出的table表格的id
          let table_book = XLSX.utils.table_to_book(tables, xlsxParam);
          const table_write = XLSX.write(table_book, {
            bookType: "xlsx",
            bookSST: true,
            type: "array",
          });
          try {
            FileSaver.saveAs(
              new Blob([table_write], { type: "application/octet-stream" }), `订单信息.xlsx`   //这里是文件名
            );
          } catch (e) {
            if (typeof console !== "undefined") console.log(e, table_write);
          }
          return table_write;
        }, 1000)
      })
    },


    updateHklsfromERP() {
      if (this.isEmpty(this.search.rkbh)) {
        this.errorMsg("请先输入认款编号");
      } else {
        let result = fco.callJava().class("Xsxx").method("diuqi").params().map(this.search.rkbh).send();
        if (result.data) { //替换类名，方法名
          console.log(result)
        } else {
          this.$message.error(result.returnInfo);
        }
      }
    },

    updateXmxxfromERP() {
      if (this.isEmpty(this.search.hth)) {
        this.errorMsg("请先输入合同号");
      } else {
        let result = fco.callJava().class("CreateHkjh").method("queryHt").params().string(this.search.hth).send();
        if (result.data.message.code == 200) { //替换类名、方法名
          this.search.ht = this.search.hth;
          this.successMsg("更新完成");
          this.queryXmxx();
        } else {
          this.$message.error(result.returnInfo);
        }
      }
    },

    autoRefreshPage() {
      if (this.isEmpty(this.userInfo.username) || this.isEmpty(this.userInfo.gh)) {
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
      if (cellValue.skrqcc) {
        return this.dateFormat("yyyy-MM-dd", cellValue.skrqcc);
      }
      if (cellValue.qdrq) {
        return this.dateFormat("yyyy-MM-dd", cellValue.qdrq);
      }
      if (cellValue.lcbjhsj) {
        return this.dateFormat("yyyy-MM-dd", cellValue.lcbjhsj);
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
      return this.formatJe(cellValue.skje, cellValue.bzcc);
    },
    formatBcrkje(cellValue) {
      return this.formatJe(cellValue.bcrkje, cellValue.currency);
    },
    formatWrkje(cellValue) {
      return this.formatJe(cellValue.wrkje, cellValue.bzcc);
    },
    formatHtydhkje(cellValue) {
      return this.formatJe(cellValue.rkje, cellValue.bz);
    },
    formatLjje(cellValue) {
      return this.formatJe(cellValue.ljje, cellValue.bz);
    },
    formatHkbl(cellValue) {
      return cellValue.lcbbfb + '%';
    },
    formatDqyfk(row) {
      if (this.isEmpty(row.dqyfk) && this.isEmpty(row.dqwfk)) {
        return '0.00';
      } else {
        return currency(row.dqyfk, { precision: 2, symbol: '', separator: ',' }).format();
      }
    },
    formatDqwfk(row) {
      if (this.isEmpty(row.dqyfk) && this.isEmpty(row.dqwfk)) {
        return currency(row.hte, { precision: 2, symbol: '', separator: ',' }).format();
      } else {
        return currency(row.dqwfk, { precision: 2, symbol: '', separator: ',' }).format();
      }
    },
    formatHte(row) {
      return currency(row.hte, { precision: 2, symbol: '', separator: ',' }).format();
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
        offset: 50,
        duration: 6000,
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
    tabClick(row, column) {
      switch (column.label) {
        case "本次认款金额":
          this.$set(row, 'isbcrkje', true);
          // if (Number(row.bcrkje) == 0 || !row.bcrkje) {
          //   this.$set(row, 'bcrkje', row.wrkje);
          // }
          break;
        default:
          return;
      }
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
    hideColumn(rowIndex) {
      if (rowIndex.rowIndex == 0) {
        rowIndex.row[21].rowSpan = 3;
      }
      if (rowIndex.rowIndex == 1) {
        return { display: "none", background: 'rgb(210,225,254)' }
      } else {
        return { background: 'rgb(210,225,254)' }
      }
    },
    cellStyleXmxx({ column }) {
      if (column.label != "代付证明文件" && column.label != "下载" && column.label != "删除" && column.label != "上传") {
        return { cursor: 'pointer' };
      }
    },
    xmxxListrowStyle({ row }) {
      if (this.xmxx.id === row.id) {
        return { 'background-color': 'rgb(39, 218, 134)' };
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
  /* background-color: rgb(208, 227, 246); */
  /* background-color: rgb(39, 218, 134); */
  background-color: transparent !important;
}

::v-deep .el-table--enable-row-hover .el-table__body tr:hover>td.el-table__cell {
  /* background-color: rgb(208, 227, 246); */
  /* background-color: rgb(39, 218, 134); */
  background-color: transparent !important;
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
