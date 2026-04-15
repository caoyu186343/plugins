<template>
  <div class="outer-wrap">
    <!-- 待认款信息 -->
    <el-card class="box-card relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}">
      <div slot="header" class="clearfix">
        <span>待认款信息</span>
      </div>
      <el-table :data="tableData.lsxx" header-align="left" :stripe="true" :size="tableSize">
        <el-table-column label="流水编号" prop="lsbh" width="150">
          <template v-slot="scope">
            <!-- <a class="nameJump" target="_blank" :href="'https://ap1.lightning.cloudcc.cn/#/commonObjects/detail/'+scope.row.lsid+'/DETAIL'"> -->
            <a class="nameJump" target="_blank" :href="getDetailPageUrl(scope.row.lsid)">
              <span> {{scope.row.lsbh}} </span>
            </a>
          </template>
        </el-table-column>
        <el-table-column label="付款公司名称" prop="fkgsmc" width="150"></el-table-column>
        <el-table-column label="回款币种" prop="bz"></el-table-column>
        <el-table-column label="收款日期" prop="skrq"></el-table-column>
        <el-table-column label="收款金额" prop="skje"></el-table-column>
        <el-table-column label="已申请认款金额" prop="ysqrkje"></el-table-column>
        <el-table-column label="剩余可申请认款金额" prop="syksqrkje">
          <template v-slot="scope">
            <span v-if="parseFloat(scope.row.syksqrkje) <= 0" style="color: red; font-weight: bold;">{{ scope.row.syksqrkje }}</span>
            <span v-else>{{ scope.row.syksqrkje }}</span>
          </template>
        </el-table-column>
        <el-table-column label="代付公司名称" prop="dfgsmc"></el-table-column>
      </el-table>
    </el-card>

    <!-- 当前认款申请队列 -->
    <el-card class="box-card relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}">
      <div slot="header" class="clearfix">
        <span>当前认款申请队列</span>
      </div>
      <el-table :data="tableData.dqrksqdl" header-align="left" :stripe="true" :size="tableSize">
        <el-table-column label="认款人员" prop="hkrmc"></el-table-column>
        <el-table-column label="认款人员工号" prop="hkrgh"></el-table-column>
        <el-table-column label="认款金额" prop="rkje"></el-table-column>
        <el-table-column label="认款状态" prop="rkzt"></el-table-column>
        <el-table-column label="审批状态" prop="rkzyqrzt"></el-table-column>
      </el-table>
    </el-card>

    <!-- 认款操作区域 -->
    <el-card class="box-card relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}">
      <div slot="header" class="clearfix">
        <span>认款操作台</span>
      </div>
      <div class="rk-toolbar rk-box" style="margin-top: 5px; display: flex; justify-content: center;">
        <div>
          是否申请认款：
          <el-select v-model="tableData.yhxx[0].sfsqrk" :disabled="isConfirmed">
            <el-option label="是" value="是"></el-option>
            <el-option label="否" value="否"></el-option>
          </el-select>
        </div>
        <div>
          <el-button type="primary" @click="save()" icon="el-icon-circle-check" :disabled="isConfirmed" v-if="tableData.yhxx[0].sfsqrk == '是'">提交认款结果</el-button>
          <el-button type="warning" @click="save()" icon="el-icon-circle-close" :disabled="isConfirmed" v-else>放弃认款</el-button>
          <!-- <span v-if="isConfirmed" style="margin-left: 50px; color: green;">您已确认该笔回款流水认款操作，当前仅可查看！</span> -->
        </div>
        <div>
          <el-button type="primary" icon="el-icon-refresh-left" @click="cancel()" :disabled="isApproved">撤回认款</el-button>
        </div>
      </div>
      <div v-if="tableData.yhxx[0].sfsqrk == '是'">
        <div class="rk-box">
          <div style="margin: 12px 0 0 0;line-height: 36px;font-size: 16px;padding-left: 12px;text-align: left;background-color:#f3f7ff;color: #080707;">汇总信息</div>
          <el-table :data="tableData.yhxx" header-align="left" :stripe="true" :size="tableSize">
            <el-table-column label="您的姓名" prop="fzrmc"></el-table-column>
            <el-table-column label="您的工号" prop="fzrgh"></el-table-column>
            <el-table-column label="您本次总计认款" prop="bczjrk">
              <template v-slot="scope">
                <div v-if="!isConfirmed">
                  <span v-if="parseFloat(scope.row.bczjrk) <= parseFloat(tableData.lsxx[0].syksqrkje)" style="color:blue; font-weight: bold;">{{ scope.row.bczjrk }}</span>
                  <span v-else style="color:red; font-weight: bold;">{{ scope.row.bczjrk }}</span>
                </div>
                <div v-else>
                  <span style="font-weight: bold;">{{ scope.row.bczjrk }}</span>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="rk-box">
          <div style="margin: 12px 0 0 0;line-height: 36px;font-size: 16px;padding-left: 12px;text-align: left;background-color:#f3f7ff;color: #080707;font-weight: 700;">
            <span>填写认款明细</span>
            <span style="margin-left: 80px; font-size: 14px; color: red; font-weight: 400;">温馨提示：请先创建基准版回款计划后再进行认款，点击左侧合同（订单）进入合同，创建或选择某一版设为基准版回款计划。</span>
          </div>
          <el-table :data="tableData.htxx" header-align="left" :stripe="true" :size="tableSize">
            <el-table-column label="合同号" prop="htbh" width="150">
              <template v-slot="scope">
                <a class="nameJump" target="_blank" :href="getDetailPageUrl(scope.row.htid)">
                  <!-- <a class="nameJump" target="_blank" :href="'https://ap1.lightning.cloudcc.cn/#/commonObjects/detail/'+scope.row.htid+'/DETAIL'"> -->
                  <span> {{scope.row.htbh}} </span>
                </a>
              </template>
            </el-table-column>
            <el-table-column label="合同名称" prop="htmc"></el-table-column>
            <!-- <el-table-column label="订单号" prop="hktjms"></el-table-column> -->
            <el-table-column label="甲方名称" prop="gsmc"></el-table-column>
            <el-table-column label="合同金额" prop="hte"></el-table-column>
            <el-table-column label="已认款金额" prop="yhkje"></el-table-column>
            <el-table-column label="待认款金额" prop="whkje"></el-table-column>
            <el-table-column label="本次认款金额">
              <template v-slot="scope">
                <el-input type="number" min="0" v-model="scope.row.rkje" :disabled="isConfirmed || scope.row.sfwjzb === '否'" @input="handleYkjeChange(scope.row)" />
                <!-- 临时取消认款对基准版回款计划的强依赖，待回款计划全面在CRM中推行填写后，打开上面一行即可 -->
<!--                <el-input type="number" min="0" v-model="scope.row.rkje" :disabled="isConfirmed" @input="handleYkjeChange(scope.row)" />-->
              </template>
            </el-table-column>
            <el-table-column label="已创建基准版回款计划" prop="sfwjzb">
            </el-table-column>
            <el-table-column label="是否已取消认款" prop="sfqx">
              <!-- <template v-slot="scope">
                <span v-if="scope.row.sfqx === '是'" style="color:#ccc; font-weight: bold; font-size: 1.2em;">认款已取消</span>
              </template> -->
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>
  </div>
</template >
<style lang="sass">
.outer-wrap
  width: 98%
  margin: 0 auto
  .relatedbox:nth-child(2),.relatedbox:nth-child(3),.relatedbox:nth-child(4)
    margin-top: 10px
  .el-button--primary
    border-color: #006dcc
    background: #006dcc
  .el-button--primary.is-disabled
    color: #FFF
    background-color: #a0cfff
    border-color: #a0cfff
  .rk-toolbar
    display: flex
    justify-content: flex-start
    align-items: center
  .rk-toolbar>div:nth-child(2)
    margin-left: 20px
  .rk-toolbar>div:nth-child(3)
    margin-left: 20px
  .rk-box
    margin-bottom: 20px
  .nameJump
    color: #006dcc
    cursor: pointer
    text-decoration: none
</style>
<script>
import axios from "../../utils/http";
import {ccservice as cs} from "../../utils/ccservice"
export default {
  name: "hls-xsrkjt",
  props: {
    elePropObj: {
      type: Object,
      default: () => ({
        username:"lijun1@cloudcc.com",
        password:"cloudcc2022"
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
      cardBodyPadding: '20px',
      tableSize: 'mini',  // medium / small / mini
      tableData:{
        hkqrId:"",  // 回款确认ID
        lsxx:[{
          fkgsmc: "",  // 付款公司名称
          bz:"",  // 币种
          skrq:"",  // 收款日期
          skje:"",  // 收款金额
          ysqrkje:"",  // 已申请认款金额
          syksqrkje:"",  // 剩余可申请认款金额
          dfgsmc:""  // 代付公司名称

        }],
        yhxx:[{
          fzrmc:"", // 您的姓名
          fzrgh:"", // 您的工号
          sfsqrk:"",  // 是否申请认款
          bczjrk:""  // 本次总计认款
        }],
        dqrksqdl:[
          {
            "hkrmc":"",  // 回款人名称
            "hkrgh":"",  // 回款人工号
            "rkje":"",  // 认款金额
            "rkzt":"",  // 认款状态
            "rkzyqrzt":"" // 审批状态
          }
        ],
        htxx:[
          {
            "htid":"",  // 合同id
            "htbh":"",  // 合同编号
            "htmc":"",  // 合同名称
            "gsmc":"",  // 公司名称
            "hte":"",  // 合同额
            "yhkje":"",  // 已回款金额
            "whkje":"",  // 未回款金额
            "认款金额":""  // 认款金额
          }
        ]
      },

      fullscreenLoading: false,
      componentInfo: {
        component: "hls-xsrkjt",
        // 按钮
        compName: "销售认款（交通）",
        icon: "#icon-anniu",
        sort: 1,
        compDesc: "销售认款界面（交通）",
        /* 组件分类：
         * private：私有组件（自己组织可见）
         * beta：组件测试版本
         */
        category: "private", // public  private
        version: "1.0.0",
      },
      style: {
        unit: "hw",
        width: 95,
        height: 100,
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
        username: "lijun1@cloudcc.com",
        password: "cloudcc2022",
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
        username: {
          lable: "管理员账号",
          type: "input",
        },
        password: {
          lable: "管理员密码",
          type: "input",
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
  created() {
    this.$Components.set(this.elePropObj.id, this);
    if (this.$Components.get("editMode") == "edit") {
      // 编辑模式不触发
      return;
    }
    let myCreated = eval("(false || " + this.eleEventObj.myCreated + ")");
    myCreated(this);
    // this.url = window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + "/api/openCall/common";
  },
  mounted() {
    // this.hideCCActiveBar();
    this.initData();
  },
  destroyed() {
    let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
    myDestroyed(this);
  },
  computed: {
    // 是否已确认认款
    isConfirmed(){
      // 获取当前用户工号
      let currentUserGh = this.tableData.yhxx[0].fzrgh;
      let isConfirmed = false;
      for(let dqrksqdlRow of this.tableData.dqrksqdl) {
        if(dqrksqdlRow.hkrgh === currentUserGh && (dqrksqdlRow.rkzt === '已确认' || dqrksqdlRow.rkzt === '未确认')) {
          isConfirmed = true;
          break;
        }
      }
      return isConfirmed;
    },
    // 认款是否已审批
    isApproved() {
      // 获取当前用户工号
      let currentUserGh = this.tableData.yhxx[0].fzrgh;
      let isApproved = true;
      for(let dqrksqdlRow of this.tableData.dqrksqdl) {
        if(dqrksqdlRow.hkrgh === currentUserGh && dqrksqdlRow.rkzyqrzt === '审批中') {
          isApproved = false;
          break;
        }
      }
      return isApproved;
    }
  },
  methods: {
    // 初始化加载数据
    initData(){
      let recordId = this.getQueryString("id");  // 线上用详情页真实ID
      // let recordId = 'b01202359C18427yALfE';  // 开发环境测试数据(回款确认ID)
      if(!recordId) {
        this.$message({
          message: '获取回款确认ID失败，请从正确的入口打开页面',
          type: 'error'
        });
        return;
      }
      this.hkqrId = recordId;
      let load = async() => {
        if(cs.noLogin()){
          await cs.login(this.elePropObj.username,this.elePropObj.password);
        }
        let result = cs.openCall("Rkjh", "yhrkjh", [recordId]);
        console.log(result);
        let zt = result.data.zt;
        console.log('zt: ' + zt);
        if(!zt) {
          this.$message({
            message: '请求数据失败',
            type: 'error'
          });
          return;
        }
        let data = result.data.data;
        // 默认是否申请认款，选是
        if(!data.yhxx[0].sfsqrk) {
          data.yhxx[0].sfsqrk = '是';
        }
        // 填充订单基本信息数据
        this.tableData = data;
      };
      load();
    },
    // 填写认款金额校验
    handleYkjeChange(row){
      let rowWhkje = parseFloat(row.whkje); // 本行项上可填写的认款金额上限
      let rowRkje = parseFloat(row.rkje); // 本行项上本次填写的认款金额

      console.log("rowWhkje: " + rowWhkje+", rowRkje: " + rowRkje);
      if(rowRkje < 0 || isNaN(rowRkje)) {
        rowRkje = 0;
        row.rkje = 0;
      } else {
        row.rkje = rowRkje
      }
      if(rowRkje > rowWhkje) {
        row.rkje = row.whkje;
      }
      this.reCalcSumRkje();
    },
    // 重新计算本次总认款金额
    reCalcSumRkje() {
      let sum = 0;
      this.tableData.htxx.forEach((obj) => {
        let rowRkje = parseFloat(obj.rkje);
        sum += rowRkje;
      });
      this.tableData.yhxx[0].bczjrk = sum.toFixed(2);
    },
    // 保存认款
    save() {
      let sfsqrk = this.tableData.yhxx[0].sfsqrk;
      if(sfsqrk === '否') {
        // 放弃认款
        if(!confirm("放弃认款后无法再次认领该笔回款，确认吗？")) {
          return;
        }

      } else if(sfsqrk === '是') {

        // 校验：认款金额为0不允许提交
        if(!this.tableData.htxx || !Array.isArray(this.tableData.htxx) || this.tableData.htxx.length < 1) {
          this.$message.error('没有可认款合同，无法提交认款！');
          return;
        }
        for(let htxx of this.tableData.htxx) {
          let rkje = htxx.rkje; // 本次认款金额
          if(this.myIsNaN(rkje)) {
            rkje = 0;
            htxx.rkje = 0;
          }

          // 校验填写的认款金额是否大于0
          /* if(this.myIsNaN(rkje) || (parseFloat(rkje) <= 0 && parseFloat(whkje) != 0)) {
            this.$message.error('填写错误：认款金额必须大于0，请更正后再进行提交操作！');
            return;
          } */
        }

        // 确认认款
        let syksqrkje = parseFloat(this.tableData.lsxx[0].syksqrkje);  // 本笔回款剩余可认款金额
        let bczjrkSum = parseFloat(this.tableData.yhxx[0].bczjrk);  // 本次认款总金额

        if(bczjrkSum <= 0) {
          this.$message.error('填写错误：本次认款总金额必须大于0，请更正后再进行提交操作！');
          return;
        }

        console.log('bczjrkSum:' + bczjrkSum+', syksqrkje:'+syksqrkje);
        if(bczjrkSum > syksqrkje) {
          this.$message.error('认款总金额不能大于该笔回款剩余可申请认款金额！');
          return;
        }
      }

      this.fullscreenLoading = true;

      console.log(this.tableData);

      this.tableData.htxx.forEach(htxx =>{
        htxx.rkje = htxx.rkje.toString();
      })

      // 调用后台方法保存认款
      let save = async() => {
        if(cs.noLogin()){
          await cs.login(this.elePropObj.username,this.elePropObj.password);
        }
        let result = cs.openCall("Rkjh", "rkxxhc", [this.hkqrId, JSON.stringify(this.tableData)]);
        this.fullscreenLoading = false;
        console.log(result);
        let zt = result.data.zt;
        console.log('zt: ' + zt);
        if(zt == 'true') {
          this.$message({
            message: '认款保存成功，请等待认款专员审核！',
            type: 'success'
          });
          // 刷新页面
          this.initData();
        } else {
          this.$message({
            message: '认款保存失败，原因：' + result.data.data,
            type: 'error'
          });
        }
      };
      save();

    },
    // 撤销认款
    cancel() {
      // 调用后台方法撤销认款
      let requestCancel = async() => {
        if(cs.noLogin()){
          await cs.login(this.elePropObj.username,this.elePropObj.password);
        }

        let lsObj = window.structuredClone(this.tableData.lsxx);
        let htxxArr = window.structuredClone(this.tableData.htxx);
        let hklxqrxx = window.structuredClone(this.tableData.yhxx);
        hklxqrxx[0].rkhtxx = htxxArr;
        hklxqrxx[0].lsqrid = this.hkqrId;
        lsObj[0].hklxqrxx = hklxqrxx;

        let result = cs.openCall("Rkjh", "rkch", [JSON.stringify(lsObj)]);
        this.fullscreenLoading = false;
        console.log(result);
        let zt = result.data.zt;
        console.log('zt: ' + zt);
        if(zt == 'true') {
          this.$message({
            message: '撤销认款成功！',
            type: 'success'
          });
          // 刷新页面
          this.initData();
        } else {
          this.$message({
            message: '撤销认款失败，原因：' + result.data.data,
            type: 'error'
          });
        }
      };
      requestCancel();
    },
    // 获取地址栏请求参数
    getQueryString(name) {
      var reg = new RegExp("(^|&)"+ name +"=([^&]*)(&|$)");
      var href = window.location.href;
      if(href.indexOf('?') < 0) {
        return null;
      }
      var paramStr = href.substring(href.indexOf('?')+1);
      var r = paramStr.match(reg);
      if(r!=null)return  unescape(r[2]); return null;
    },
    // 获取详情页地址
    getDetailPageUrl(recordId) {
      if(this.isPC()) {
        return `https://ap1.lightning.cloudcc.cn/#/commonObjects/detail/${recordId}/DETAIL`
      } else {
        return `https://ap1.lightning.cloudcc.cn/ltnh5/#/views/home-page/generic-object/Detail?recordId=${recordId}`;
      }
    },
    isPC() {
      let devInfo=navigator.userAgent;
      return devInfo.indexOf("Windows")>-1;
    },
    // 隐藏CC详情页的活动与动态面板
    hideCCActiveBar() {
      let ele = document.querySelector("#relationInfoBox > div.el-card.is-always-shadow > div > div > div > div.activeDynamicContent > svg");
      const event = new MouseEvent('click', {
        view: window,
        bubbles: true,
        cancelable: true
      });
      if(ele)
        ele.dispatchEvent(event);
    },
    myMouseover() {
      let mouseoverEvent = eval(
          "(false || " + this.eleEventObj.myMouseover + ")"
      );
      mouseoverEvent(this);
    },
    myIsNaN(val) {
      return parseFloat(val).toString() == 'NaN';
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
  },
};
</script>
<style >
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
</style>
