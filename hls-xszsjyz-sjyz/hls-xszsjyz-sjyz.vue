<template>
  <div class="opportunity-form">
    <!-- ========== 线索跟进信息 ========== -->
    <div class="form-section">
      <h3>线索跟进信息</h3>
      <el-form
        label-position="right"
        label-width="120px"
        :model="gjxx"
        :rules="gjxxRules"
        ref="gjxxFormRef"
      >
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="是否放弃">
              <el-switch
                v-model="gjxx.qrgj"
                @change="handleQrgjChange"
              ></el-switch>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 跟进信息 -->
        <div v-if="!gjxx.qrgj">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="装置行业" prop="zzhy">
                <el-select
                  v-model="gjxx.zzhy"
                  filterable
                  placeholder="请选择装置行业"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in zzhyOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="线索分类" prop="xsfl" v-if="!isOldProcess">
                <el-select
                  v-model="gjxx.xsfl"
                  filterable
                  placeholder="请选择线索分类"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in xsflOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item
                label="确认业主单位"
                prop="qryzdw"
                v-if="gjxx.showKhField"
              >
                <el-select
                  v-model="gjxx.qryzdw"
                  filterable
                  remote
                  reserve-keyword
                  :remote-method="loadKh"
                  :loading="khLoading"
                  placeholder="请输入业主单位名称搜索"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in khOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 放弃信息 -->
        <div v-if="gjxx.qrgj">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="丢弃原因" prop="dqyyselect">
                <el-select
                  v-model="gjxx.dqyyselect"
                  filterable
                  placeholder="请选择丢弃原因"
                  style="width: 100%"
                  @change="handleDqyyChange"
                >
                  <el-option
                    v-for="item in dqyyselectOptions"
                    :key="item.dvalue"
                    :label="item.dlabel"
                    :value="item.dvalue"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8" v-if="gjxx.dqyyselect === '其他'">
              <el-form-item label="其他原因说明" prop="dqyy">
                <el-input
                  v-model="gjxx.dqyy"
                  type="textarea"
                  autosize
                  placeholder="请输入其他原因说明"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <div v-if="gjxx.dqyyselect === '与已建立的商机重复'">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="商机编号" prop="cfsjbh">
                  <el-select
                    v-model="gjxx.cfsjbh"
                    filterable
                    remote
                    reserve-keyword
                    :remote-method="loadsjbh"
                    :loading="sjbhLoading"
                    placeholder="请输入商机编号搜索"
                    style="width: 100%"
                    @change="loadcjsj"
                  >
                    <el-option
                      v-for="item in sjbhOptions"
                      :key="item.value"
                      :label="item.label"
                      :createdate="item.createdate"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>

              <el-col :span="8">
                <el-form-item label="商机创建时间">
                  <el-input
                    v-model="gjxx.cfsjbhcjsj"
                    disabled
                    placeholder="选择商机后自动显示"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-form>
    </div>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
      <!-- 上部分：基本信息 -->
      <div class="form-section" v-if="showxszsjDetail">
        <h3>基本信息</h3>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="商机名称" prop="sjmc">
              <el-input v-model="form.sjmc" placeholder="请输入商机名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="业务线" prop="ywx">
              <el-select
                v-model="form.ywx"
                placeholder="请选择业务线"
                clearable
                @change="handleBusinessLineChange"
              >
                <el-option
                  v-for="item in ywxOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="商机类型" prop="sjlx">
              <el-select
                v-model="form.sjlx"
                placeholder="请选择商机类型"
                clearable
                :disabled="!form.ywx"
              >
                <el-option
                  v-for="item in sjlxOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="装置行业" prop="zzhy">
              <el-select
                v-model="form.zzhy"
                placeholder="请选择装置行业"
                clearable
                :disabled="form.yhttz!=''  "
              >
                <el-option
                  v-for="item in zzhyOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="主业态" prop="zyt">
              <el-select
                v-model="form.zyt"
                placeholder="请选择主业态"
                clearable
                @change="handleBusinessLineChangeZyt"
              >
                <el-option
                  v-for="item in zytOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="其他业态" prop="qtyt">
              <el-select
                v-model="form.qtyt"
                placeholder="请选择其他业态"
                clearable
                multiple
                :disabled="!form.zyt"
              >
                <el-option
                  v-for="item in qtytOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="项目类型" prop="xmlx">
              <el-select
                v-model="form.xmlx"
                placeholder="请选择项目类型"
                clearable
                @click="handleProjectTypeChange"
              >
                <el-option
                  v-for="item in xmlxOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 设计院字段：精准放在项目类型后面（第三行第二个列） -->
          <el-col :span="8">
            <el-form-item
              label="设计院"
              prop="sjy"
              v-if="showxszsjDetail"
            >
              <el-select
                v-model="form.sjy"
                filterable
                remote
                reserve-keyword
                :remote-method="loadSjy"
                :loading="sjyLoading"
                placeholder="请输入设计院名称搜索"
                style="width: 100%"
              >
                <el-option
                  v-for="item in sjyOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="showOriginalContractField">
            <el-form-item label="原合同台账" prop="yhttz">
              <el-input
                v-model="form.yhttzName"
                placeholder="请选择原合同台账"
                readonly
                @click.native="openOriginalContractDialog"
                class="lookup-field"
              >
                <template slot="append">
                  <i
                    class="el-icon-search"
                    @click="openOriginalContractDialog"
                  ></i>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 国外系统相关字段行1（条件显示） -->
<el-row :gutter="20" v-if="showForeignSystemField">
  <el-col :span="8">
    <el-form-item label="国外控制系统厂家" prop="gwkzxtcj" required>
      <el-select
        v-model="form.gwkzxtcj"
        placeholder="请选择国外控制系统厂家"
        clearable
        style="width: 100%"
        @change="handleGwkzxtcjChange"
      >
        <el-option
          v-for="item in gwkzxtcjOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </el-form-item>
  </el-col>
  <el-col :span="8">
            <el-form-item label="国外控制系统软件硬件型号" prop="gwkzxtrjyyjxh" required>
              <el-select
                v-model="form.gwkzxtrjyyjxh"
                placeholder="请选择国外控制系统软件硬件型号"
                multiple
                filterable
                clearable
                style="width: 100%"
                @change="handleGwkzxtrjyyjxhChange"
              >
                <el-option
                  v-for="item in currentGwkzxtrjyyjxhOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
  
</el-row>

        <!-- 国外系统相关字段行2（条件显示） -->
        <el-row :gutter="20" v-if="showForeignSystemField">
          <el-col :span="8" v-if="form.gwkzxtcj === '其他'">
    <el-form-item label="其他厂家" prop="gwkzxtcjOther" required>
      <el-input
        v-model="form.gwkzxtcjOther"
        placeholder="请输入其他厂家名称"
      />
    </el-form-item>
  </el-col>
          <el-col :span="8" v-if="form.gwkzxtrjyyjxh.includes('其他')">
            <el-form-item label="其他型号" prop="gwkzxtrjyyjxhOther" required>
              <el-input
                v-model="form.gwkzxtrjyyjxhOther"
                placeholder="请输入其他型号"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="预计合同移交日期" prop="yjhtyjrq">
              <el-date-picker
                v-model="form.yjhtyjrq"
                type="date"
                placeholder="选择日期"
                value-format="yyyy-MM-dd"
                @change="validateDates"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预计出厂日期" prop="yjccrq">
              <el-date-picker
                v-model="form.yjccrq"
                type="date"
                placeholder="选择日期"
                value-format="yyyy-MM-dd"
                @change="validateDates"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预计投运日期" prop="yjtyrq">
              <el-date-picker
                v-model="form.yjtyrq"
                type="date"
                placeholder="选择日期"
                value-format="yyyy-MM-dd"
                @change="validateDates"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <!-- 下部分：产品线信息 -->
      <div class="form-section" v-if="showxszsjDetail">
        <h3>产品线信息</h3>
        <div class="table-header-actions">
          <el-button
            type="primary"
            icon="el-icon-plus"
            size="small"
            @click="addProductLine"
          >
            添加产品线
          </el-button>
        </div>
        <el-table
          :data="form.cpxxx"
          border
          style="width: 100%"
          empty-text="暂无数据，请点击上方按钮添加产品线"
        >
          <el-table-column label="操作" width="120" align="center">
            <template slot-scope="scope">
              <el-button
                type="danger"
                icon="el-icon-delete"
                size="mini"
                @click="deleteProductLine(scope.$index)"
                class="delete-btn"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="产品线" prop="cpx" min-width="200">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.cpx"
                placeholder="请选择产品线"
                size="small"
                readonly
                @click.native="openProductDialog(scope.$index)"
                class="product-select-input"
              >
                <i
                  slot="suffix"
                  class="el-icon-search"
                  style="cursor: pointer"
                ></i>
              </el-input>
            </template>
          </el-table-column>
          <el-table-column label="产品线编码" prop="cpxbm" min-width="200">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.cpxbm"
                placeholder="产品线编码"
                size="small"
                readonly
              />
            </template>
          </el-table-column>
          <el-table-column label="预计签约金额" prop="yjqyje" min-width="200">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.yjqyje"
                placeholder="请输入金额"
                size="small"
                @input="handleAmountInput(scope.$index, $event)"
              />
            </template>
          </el-table-column>
        </el-table>

        <!-- 产品线选择弹窗 -->
        <el-dialog
          title="选择产品线"
          :visible.sync="productDialogVisible"
          width="60%"
          :close-on-click-modal="false"
          :modal-append-to-body="false"
          append-to-body
          class="product-dialog"
        >
          <!-- 搜索区域 - 不参与滚动 -->
          <div class="dialog-search">
            <el-input
              v-model="productSearch.keyword"
              placeholder="请输入产品线名称或编码"
              style="width: 300px; margin-right: 16px"
              @keyup.enter.native="searchProducts"
            >
              <el-button
                slot="append"
                icon="el-icon-search"
                @click="searchProducts"
              />
            </el-input>
            <el-button @click="resetProductSearch">重置</el-button>
          </div>

          <!-- 表格使用固定高度 -->
          <el-table
            :data="productList"
            border
            height="400px"
            @row-click="handleProductSelect"
            highlight-current-row
            style="width: 100%; margin-top: 16px"
          >
            <el-table-column
              type="index"
              label="序号"
              width="60"
              align="center"
            />
            <el-table-column prop="name" label="产品线名称" min-width="200" />
            <el-table-column prop="code" label="产品线编码" min-width="200" />
            <el-table-column prop="zzhyx" label="装置行业线" min-width="200" />
            <el-table-column
              prop="ywx"
              label="业务线"
              min-width="200"
              show-overflow-tooltip
            />
          </el-table>

          <!-- 底部按钮 - 不参与滚动 -->
          <div slot="footer" class="dialog-footer">
            <el-button @click="productDialogVisible = false">取消</el-button>
          </div>
        </el-dialog>
        <!-- 原合同台账选择弹窗 -->
        <el-dialog
          title="选择原合同台账"
          :visible.sync="originalContractDialogVisible"
          width="60%"
          :close-on-click-modal="false"
          :modal-append-to-body="false"
          append-to-body
          class="original-contract-dialog"
        >
          <!-- 搜索区域 -->
          <div class="dialog-search">
            <el-input
              v-model="originalContractSearch.keyword"
              placeholder="请输入合同编号、合同名称或客户名称"
              style="width: 300px; margin-right: 16px"
              @keyup.enter.native="searchOriginalContracts"
            >
              <el-button
                slot="append"
                icon="el-icon-search"
                @click="searchOriginalContracts"
              />
            </el-input>
            <el-button @click="resetOriginalContractSearch">重置</el-button>
          </div>

          <!-- 表格使用固定高度实现内部滚动 -->
          <el-table
            :data="originalContractList"
            border
            height="400px"
            @row-click="handleOriginalContractSelect"
            highlight-current-row
            style="width: 100%; margin-top: 16px"
          >
            <el-table-column
              type="index"
              label="序号"
              width="60"
              align="center"
            />
            <el-table-column prop="name" label="台账名称" min-width="150" />
            <el-table-column prop="hth" label="合同号" min-width="200" />
            <el-table-column prop="xmhwb" label="项目号" min-width="150" />
            <el-table-column prop="zzyh" label="最终用户" min-width="120" />
            <el-table-column prop="zzhy" label="装置行业" min-width="120" />
          </el-table>

          <!-- 底部按钮 -->
          <div slot="footer" class="dialog-footer">
            <el-button @click="originalContractDialogVisible = false"
              >取消</el-button
            >
          </div>
        </el-dialog>
      </div>

      <div class="form-actions">
        <el-button
          type="primary"
          @click="submitForm"
          :loading="loading"
          :disabled="loading"
          >{{ loading ? "提交中..." : "提交" }}</el-button
        >
        <el-button @click="resetForm">重置</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { fengerUtils as fus } from "../../utils/fengerUtils";
import { fccopen as fco } from "../../utils/fccopen";
export default {
  name: "OpportunityForm",
  data() {
    // 日期校验函数
    const validateDates = (rule, value, callback) => {
      if (!this.form.yjccrq || !this.form.yjtyrq || !this.form.yjhtyjrq) {
        callback();
        return;
      }

      const factoryDate = new Date(this.form.yjccrq);
      const operationDate = new Date(this.form.yjtyrq);
      const handoverDate = new Date(this.form.yjhtyjrq);

      if (factoryDate >= operationDate) {
        callback(new Error("预计出厂日期必须小于预计投运日期"));
      } else if (handoverDate >= factoryDate) {
        callback(new Error("预计合同移交日期必须小于预计出厂日期"));
      } else {
        callback();
      }
    };

    // 修正为通用校验（若保留）
    //const validateForeignSystem = (rule, value, callback) => {
    //  if (this.showForeignSystemField && !value) {
    //    const msg = rule.field === 'gwkzxtcj' ? "国外控制系统厂家为必填项" : "国外控制系统软件硬件型号为必填项";
    //    callback(new Error(msg));
    //  } else {
    //    callback();
    //  }
    //};

    // 原合同台账必填验证
    const validateOriginalContract = (rule, value, callback) => {
      if (this.showOriginalContractField && !this.form.yhttz) {
        callback(new Error("原合同台账为必填项"));
      } else {
        callback();
      }
    };
    return {
      componentInfo: {
        component: "hls-xszsjyz-sjyz",
        compName: "hls-xszsjyz-sjyz",
        compDesc: "Component ywx information",
      },
      // ========== 线索跟进数据 ==========
      gjxx: {
        zzhy: "",
        id: "",
        qrgj: false,
        dqyy: "",
        qryzdw: "",
        dqyyselect: "",
        cfsjbh: "",
        cfsjbhcjsj: "",
        xsfl: "",
        isOldProcess: false,
        showKhField:true,
      },
      gjxxRules: {
        zzhy: [
          { required: true, message: "请选择装置行业", trigger: "change" },
        ],
        qryzdw: [
          { required: true, message: "请选择确认业主单位", trigger: "change" },
        ],
        xsfl: [
          { required: true, message: "请选择线索分类", trigger: "change" },
        ],
        dqyyselect: [
          { required: true, message: "请选择丢弃原因", trigger: "change" },
        ],
        dqyy: [
          { required: true, message: "请输入其他原因说明", trigger: "blur" },
        ],
        cfsjbh: [
          { required: true, message: "请选择商机编号", trigger: "change" },
        ],
      },

      // 线索跟进相关选项
      gjxxZzhyOptions: [],
      dqyyselectOptions: [],
      xsflOptions: [
        { value: "热线索", label: "热线索" },
        { value: "冷线索", label: "冷线索" },
      ],
      khOptions: [],
      sjbhOptions: [],
      // 新增设计院相关选项和加载状态
      sjyOptions: [],
      sjyLoading: false,

      // 加载状态
      khLoading: false,
      sjbhLoading: false,

      // 是否为旧流程
      isOldProcess: false,
      departmentList: [
        "10012301","10012303","10012306","10012311","10012302","10012308","10012304","10012305","10012309","10012307","10012310","10012409","10012333","10012335","10012339","10012334","10012342","10012338","10012341","10012365","10012340","10012337","10012336"
      ],
      // ========== 商机转换部分数据 ==========
      form: {
        zt: "", // 状态
        sjmc: "", // 商机名称
        ywx: "", // 业务线
        sjlx: "", // 商机类型
        zzhy: "", // 装置行业
        sjly: "", // 商机来源
        zyt: "", // 主业态
        qtyt: "", // 其他业态
        xmlx: "", // 项目类型
        yhttz: "", // 原合同台账ID
        yhttzName: "", // 原合同台账名称（显示用）
        yjhtyjrq: "", // 预计合同移交日期
        yjccrq: "", // 预计出厂日期
        yjtyrq: "", // 预计投运日期
        cpxxx: [], // 产品线信息
        sjy: "", // 新增：设计院字段（放在form里）
        gwkzxtcj: "", // 国外控制系统厂家（新增）
        gwkzxtcjOther: "", // 其他厂家（新增）
        gwkzxtrjyyjxh: [], // 国外控制系统软件硬件型号（多选，新增）
        gwkzxtrjyyjxhOther: "", // 其他型号（新增）
      },
      loading: false,
      
      // 产品线弹窗相关数据
      productDialogVisible: false,
      currentEditIndex: -1,
      productSearch: {
        keyword: "",
      },
      productList: [],
      selectedProduct: null,
      // 原合同台账弹窗相关数据
      originalContractDialogVisible: false,
      originalContractSearch: {
        keyword: "",
      },
      originalContractList: [
        // 模拟数据
        {
          id: "1",
          contractNo: "HT20230001",
          contractName: "XX项目控制系统合同",
          customerName: "XX公司",
          amount: 500000,
        },
        {
          id: "2",
          contractNo: "HT20230002",
          contractName: "YY项目服务合同",
          customerName: "YY公司",
          amount: 300000,
        },
        {
          id: "3",
          contractNo: "HT20230003",
          contractName: "ZZ项目维护合同",
          customerName: "ZZ公司",
          amount: 200000,
        },
      ],
      mockProductData: [],
      rules: {
        zt: [{ required: true, message: "请选择状态", trigger: "change" }],
        sjmc: [{ required: true, message: "请输入商机名称", trigger: "blur" }],
        ywx: [{ required: true, message: "请选择业务线", trigger: "change" }],
        sjlx: [
          { required: true, message: "请选择商机类型", trigger: "change" },
        ],
        zzhy: [
          { required: true, message: "请选择装置行业", trigger: "change" },
        ],
        sjly: [
          { required: true, message: "请选择商机来源", trigger: "change" },
        ],
        zyt: [{ required: true, message: "请选择主业态", trigger: "change" }],
        qtyt: [
          { required: true, message: "请选择其他业态", trigger: "change" },
        ],
        
        xmlx: [
          { required: true, message: "请选择项目类型", trigger: "change" },
        ],
        
        yhttz: [{ validator: validateOriginalContract, trigger: "change" }],
        yjhtyjrq: [
          {
            required: true,
            message: "请选择预计合同移交日期",
            trigger: "change",
          },
          { validator: validateDates, trigger: "change" },
        ],
        yjccrq: [
          { required: true, message: "请选择预计出厂日期", trigger: "change" },
          { validator: validateDates, trigger: "change" },
        ],
        yjtyrq: [
          { required: true, message: "请选择预计投运日期", trigger: "change" },
          { validator: validateDates, trigger: "change" },
        ],
        // 新增：设计院字段校验规则
        sjy: [
          { required: true, message: "请选择设计院", trigger: "change" },
        ],
        gwkzxtcj: [
        { required: true, message: "请选择国外控制系统厂家", trigger: "change" },
        ],
        gwkzxtcjOther: [
          { required: true, message: "请输入其他厂家", trigger: "blur" },
        ],
        gwkzxtrjyyjxh: [
          { required: true, message: "请选择国外控制系统软件硬件型号", trigger: "change" },
        ],
        gwkzxtrjyyjxhOther: [
          { required: true, message: "请输入其他型号", trigger: "blur" },
        ],
        
      },
      // 下拉选项数据
      ztOptions: [
        { label: "新建", value: "new" },
        { label: "进行中", value: "inProgress" },
        { label: "已完成", value: "completed" },
        { label: "已关闭", value: "closed" },
      ],
      ywxOptions: [
        { label: "系统销售业务", value: "系统销售业务" },
        { label: "系统服务业务", value: "系统服务业务" },
        {
          label: "海外工业自动化（国内EPC）",
          value: "海外工业自动化（国内EPC）",
        },
        {
          label: "海外工业自动化（海外直销）",
          value: "海外工业自动化（海外直销）",
        },
      ],
      gwkzxtcjOptions: [
      { label: "横河YOKOGAWA", value: "横河YOKOGAWA" },
      { label: "霍尼韦尔HONEYWELL", value: "霍尼韦尔HONEYWELL" },
      { label: "西门子SIEMENS", value: "西门子SIEMENS" },
      { label: "罗克韦尔", value: "罗克韦尔" },
      { label: "GE", value: "GE" },
      { label: "艾默生EMERSON", value: "艾默生EMERSON" },
      { label: "ABB", value: "ABB" },
      { label: "施耐德Schneider", value: "施耐德Schneider" },
      { label: "其他", value: "其他" },
    ],
    // 按厂家对应型号的映射（用于动态切换型号选项）
    gwkzxtrjyyjxhMap: {
      "横河YOKOGAWA": [
        { label: "centum CS", value: "centum CS" },
        { label: "cs 3000", value: "cs 3000" },
        { label: "centum VP", value: "centum VP" },
        { label: "ProSafe", value: "ProSafe" },
        { label: "其他", value: "其他" },
      ],
      "霍尼韦尔HONEYWELL": [
        { label: "TPS", value: "TPS" },
        { label: "PKS300", value: "PKS300" },
        { label: "PKS200", value: "PKS200" },
        { label: "PlantCruise", value: "PlantCruise" },
        { label: "SM(Safety Manager)", value: "SM(Safety Manager)" },
        { label: "其他", value: "其他" },
      ],
      "西门子SIEMENS": [
        { label: "S7-300", value: "S7-300" },
        { label: "S7-200", value: "S7-200" },
        { label: "S7-1200", value: "S7-1200" },
        { label: "S7-1500", value: "S7-1500" },
        { label: "S7-SMART", value: "S7-SMART" },
        { label: "PCS7", value: "PCS7" },
        { label: "WINCC", value: "WINCC" },
        { label: "其他", value: "其他" },
      ],
      "罗克韦尔": [
        { label: "AB", value: "AB" },
        { label: "其他", value: "其他" },
      ],
      "GE": [
        { label: "IFIX", value: "IFIX" },
        { label: "其他", value: "其他" },
      ],
      "艾默生EMERSON": [
        { label: "Ovation", value: "Ovation" },
        { label: "艾默生Deltav", value: "艾默生Deltav" },
        { label: "其他", value: "其他" },
      ],
      "ABB": [
        { label: "ABB 800xA", value: "ABB 800xA" },
        { label: "其他", value: "其他" },
      ],
      "施耐德Schneider": [
        { label: "Tricon SIS", value: "Tricon SIS" },
        { label: "Foxboro I/A Series", value: "Foxboro I/A Series" },
        { label: "其他", value: "其他" },
      ],
      "其他": [
        { label: "其他", value: "其他" },
      ],
    },
      businessLineToOpportunityZyt: {
        // 控制系统关联业务
        "控制系统": [
          "国产化替代",
          "100%国产化",
          "IOI工品优集", 
          "服务业务",
          "智能工厂",
          "EPC总包",
          "仪控总包",
          "仪表单品",
          "PA/FA协同"
        ],
        
        // 仪表单品关联业务
        "仪表单品": [
          "国产化替代",
          "100%国产化",
          "IOI工品优集", 
          "服务业务",
          "智能工厂",
          "EPC总包",
          "仪控总包",
          "控制系统",
          "PA/FA协同"
        ],
        
        // 智能工厂关联业务
        "智能工厂": [
          "国产化替代",
          "100%国产化",
          "IOI工品优集", 
          "服务业务",
          "EPC总包",
          "仪控总包",
          "控制系统",
          "仪表单品",
          "PA/FA协同"
        ],
        
        // 服务业务关联业务
        "服务业务": [
          "国产化替代",
          "100%国产化",
          "IOI工品优集", 
          "智能工厂",
          "EPC总包",
          "控制系统",
          "仪控总包",
          "仪表单品",
          "PA/FA协同"
        ],
        
        // 仪控总包关联业务
        "仪控总包": [
          "国产化替代",
          "100%国产化",
          "IOI工品优集", 
          "服务业务",
          "智能工厂",
          "PA/FA协同",
          "EPC总包"
        ],
        
        // EPC总包关联业务
        "EPC总包": [
          "服务业务",
          "智能工厂",
          "控制系统",
          "仪表单品",
          "PA/FA协同",
          "仪控总包",
          "国产化替代",
          "100%国产化",
          "IOI工品优集"
        ],
        
        // PA/FA协同关联业务
        "PA/FA协同": [
          "控制系统",
          "仪表单品",
          "智能工厂",
          "服务业务",
          "仪控总包",
          "EPC总包",
          "国产化替代",
          "100%国产化",
          "IOI工品优集"
        ],
        
        // 国产化替代关联业务
        "国产化": [
          "控制系统",
          "仪表单品",
          "智能工厂",
          "服务业务",
          "仪控总包",
          "EPC总包",
          "PA/FA协同",
          "国产化替代",
          "100%国产化",
          "IOI工品优集",
        ],
        
        // IOI工品优集关联业务
        "IOI工品优集": [
          "服务业务",
          "智能工厂",
          "EPC总包",
          "仪控总包",
          "控制系统",
          "仪表单品",
          "国产化替代",
          "100%国产化",
          "PA/FA协同"
        ],
        "其他": [
          "控制系统",
          "仪表单品",
          "智能工厂",
          "服务业务",
          "仪控总包",
          "PA/FA协同",
          "EPC总包",
          "国产化替代",
          "IOI工品优集",
          "100%国产化",
          "无"
        ],
      },
      businessLineToOpportunityType: {
        系统销售业务: [
          "成套项目合同",
          "装备产品销售合同",
          "仪表产品销售合同",
          "一般产品销售合同",
          "咨询服务合同",
          "工程项目合同",
          
          "开口合同",
        ],
        系统服务业务: [
          
          "备件产品销售合同",
          "年保/维保服务合同",
          "软件升级服务合同",
          "点检服务合同",
          "退役系统升级项目合同",
          "产品维修服务合同",
          "现场服务合同",
          "培训服务合同",
          "系统扩容服务合同",
          "系统扩容项目合同",
          "仪表产品销售合同",
          "增值项目合同",
          "增值服务合同",
        ],
        "海外工业自动化（国内EPC）": [
          "成套项目合同",
          "装备产品销售合同",
          "仪表产品销售合同",
          "一般产品销售合同",
          
          "开口合同",
          "备件产品销售合同",
          "年保/维保服务合同",
          "软件升级服务合同",
          "点检服务合同",
          "退役系统升级项目合同",
          "产品维修服务合同",
          "现场服务合同",
          "培训服务合同",
          "系统扩容项目合同",
          "系统扩容服务合同",
          "工程项目合同",
          "咨询服务合同",
        ],
        "海外工业自动化（海外直销）": [
          "工程项目合同",
          "系统扩容服务合同",
          "系统扩容项目合同",
          "咨询服务合同",
          "成套项目合同",
          "装备产品销售合同",
          "仪表产品销售合同",
          "一般产品销售合同",
          
          "开口合同",
          "备件产品销售合同",
          "年保/维保服务合同",
          "软件升级服务合同",
          "点检服务合同",
          "退役系统升级项目合同",
          "产品维修服务合同",
          "现场服务合同",
          "培训服务合同",
        ],
      },
      sjlxOptions: [
        { label: "工程项目合同", value: "工程项目合同" },
        { label: "备件产品销售合同", value: "备件产品销售合同" },
        { label: "仪表产品销售合同", value: "仪表产品销售合同" },
        { label: "系统扩容服务合同", value: "系统扩容服务合同" },
        { label: "系统扩容项目合同", value: "系统扩容项目合同" },
        { label: "现场服务合同", value: "现场服务合同" },
        { label: "软件升级服务合同", value: "软件升级服务合同" },
        { label: "退役系统升级项目合同", value: "退役系统升级项目合同" },
        { label: "点检服务合同", value: "点检服务合同" },
        { label: "年保/维保服务合同", value: "年保/维保服务合同" },
        { label: "产品维修服务合同", value: "产品维修服务合同" },
        { label: "培训服务合同", value: "培训服务合同" },
        { label: "成套项目合同", value: "成套项目合同" },
        { label: "一般产品销售合同", value: "一般产品销售合同" },
        { label: "咨询服务合同", value: "咨询服务合同" },
        
        { label: "开口合同", value: "开口合同" },
        { label: "装备产品销售合同", value: "装备产品销售合同" },
        { label: "国外系统改造工程项目", value: "国外系统改造工程项目" },
        { label: "增值项目合同", value: "增值项目合同" },
        { label: "增值服务合同", value: "增值服务合同" },
      ],
      zzhyOptions: [
        {
          label: "火电装置（300MW及以上）(PA)",
          value: "火电装置（300MW及以上）(PA)",
        },
        { label: "热电装置(PA)", value: "热电装置(PA)" },
        {
          label: "新能源装置(PA)",
          value: "新能源装置(PA)",
        },
        { label: "石化装置(PA)", value: "石化装置(PA)" },
        {
          label: "大化工装置(PA)",
          value: "大化工装置(PA)",
        },
        { label: "油气装置(PA)", value: "油气装置(PA)" },
        { label: "冶金装置(PA)", value: "冶金装置(PA)" },
        { label: "建材装置(PA)", value: "建材装置(PA)" },
        { label: "食品装置(PA)", value: "食品装置(PA)" },
        { label: "制药装置(PA)", value: "制药装置(PA)" },
        { label: "造纸装置(PA)", value: "造纸装置(PA)" },
        { label: "绿氢装置(PA)", value: "绿氢装置(PA)" },
        { label: "船舶装置(PA)", value: "船舶装置(PA)" },
        {
          label: "智慧园区装置(PA)",
          value: "智慧园区装置(PA)",
        },
        {
          label: "精细化工装置(PA)",
          value: "精细化工装置(PA)",
        },
        { label: "其它装置(PA)", value: "其它装置(PA)" },
      ],
      sjlyOptions: [
        { label: "长期合作伙伴（分包方）", value: "长期合作伙伴（分包方）" },
        {
          label: "与最终用户谈好（项目型）",
          value: "与最终用户谈好（项目型）",
        },
        { label: "客户自行采购", value: "客户自行采购" },
        { label: "服务型业务，老客户增购", value: "服务型业务，老客户增购" },
        { label: "经销商介绍", value: "经销商介绍" },
        { label: "方寸智服自行咨询", value: "方寸智服自行咨询" },
        { label: "第三方招投标网站", value: "第三方招投标网站" },
        { label: "长期合作客户", value: "长期合作客户" },
        { label: "其他", value: "其他" },
        { label: "展会转化", value: "展会转化" },
        { label: "公共资源", value: "公共资源" },
        { label: "客户介绍", value: "客户介绍" },
        { label: "项目信息网站", value: "项目信息网站" },
        { label: "服务繁衍", value: "服务繁衍" },
        { label: "客户主动联系", value: "客户主动联系" },
        { label: "项目经理提供", value: "项目经理提供" },
        { label: "中项网", value: "中项网" },
        { label: "基于线索挖掘", value: "基于线索挖掘" },
      ],
      zytOptions: [
        { label: "控制系统", value: "控制系统" },
        { label: "仪表单品", value: "仪表单品" },
        { label: "智能工厂", value: "智能工厂" },
        { label: "服务业务", value: "服务业务" },
        { label: "仪控总包", value: "仪控总包" },
        { label: "EPC总包", value: "EPC总包" },
        { label: "PA/FA协同", value: "PA/FA协同" },
        { label: "国产化", value: "国产化" },
        { label: "IOI工品优集", value: "IOI工品优集" },
        { label: "其他", value: "其他" },
      ],
      qtytOptions: [
        { label: "控制系统", value: "控制系统" },
        { label: "仪表单品", value: "仪表单品" },
        { label: "智能工厂", value: "智能工厂" },
        { label: "服务业务", value: "服务业务" },
        { label: "仪控总包", value: "仪控总包" },
        { label: "EPC总包", value: "EPC总包" },
        { label: "PA/FA协同", value: "PA/FA协同" },
        { label: "国产化替代", value: "国产化替代" },
        { label: "100%国产化", value: "100%国产化" },
        { label: "IOI工品优集", value: "IOI工品优集" },
        { label: "无", value: "无" },
      ],
      xmlxOptions: [
        { label: "新建", value: "新建" },
        { label: "老系统改造", value: "老系统改造" },
        // { label: "国外系统改造", value: "国外系统改造" },
        { label: "搬迁", value: "搬迁" },
      ],
      
    };
  },
  computed: {
    //showForeignSystemField() {
    //  return this.form.xmlx === "国外系统改造";
    //},
    // 显示原合同台账字段
    showOriginalContractField() {
      const isSystemService = this.form.ywx === "系统服务业务";
      const isServiceContract =
        this.form.sjlx === "备件产品销售合同" ||
        this.form.sjlx === "系统扩容服务合同" ||
        this.form.sjlx === "系统扩容项目合同" ||
        this.form.sjlx === "现场服务合同" ||
        this.form.sjlx === "软件升级服务合同" ||
        this.form.sjlx === "增值项目合同" ||
        this.form.sjlx === "增值服务合同" ||
        this.form.sjlx === "退役系统升级项目合同" ||
        this.form.sjlx === "点检服务合同" ||
        this.form.sjlx === "年保/维保服务合同" ||
        this.form.sjlx === "产品维修服务合同" ;
      return isSystemService || isServiceContract;
    },
    // showKhField() {
    //   if (this.gjxx.qrgj) return false;
    //   return this.isshowKh();
    // },
    showxszsjDetail() {
      if (this.gjxx.xsfl === "热线索" && this.gjxx.qrgj === false) {
        return true;
      } else {
        return false;
      }
    },
    // 新增：判断是否显示国外系统相关字段
      showForeignSystemField() {
        const qtytList = Array.isArray(this.form.qtyt) ? this.form.qtyt : (this.form.qtyt ? this.form.qtyt.split(',') : []);
        const hasGuoChanHuaTiDai = qtytList.some(item => item.trim() === "国产化替代");
        const has100GuoChanHua = qtytList.some(item => item.replace(/\s+/g, '') === "100%国产化");
        return hasGuoChanHuaTiDai || has100GuoChanHua;
      },
      // 动态获取当前厂家对应的型号选项
      currentGwkzxtrjyyjxhOptions() {
        return this.gwkzxtrjyyjxhMap[this.form.gwkzxtcj] || [];
      },
    
  },
  mounted() {
    this.form.sjmc = localStorage.getItem("xxxxName");
    this.SearchProductLine();

    // 加载线索跟进相关数据
    this.loadGjxxData();

    this.gjxx.showKhField = this.isshowKh();
  },
  methods: {
    // ========== 线索跟进相关方法 ==========
    // 加载线索跟进数据
    loadGjxxData() {
      this.loadZzhyOptions();
      this.loadUserInfo();
    },

    // 加载装置行业选项
    loadZzhyOptions() {
      fco
        .init()
        .username(this.elePropObj?.username || "lijun1@cloudcc.com")
        .password(this.elePropObj?.password || "cloudcc2022")
        .init();

      const fcs = this.changeFcs();
      this.gjxxZzhyOptions = fcs.cqlQuery(
        "dataOption",
        `select dvalue,dlabel from dataOption where dtype='杭和装置行业' and is_deleted = 0 order by dorder asc`
      );
      this.dqyyselectOptions = fcs.cqlQuery(
        "dataOption",
        `select dvalue,dlabel from dataOption where dtype='线索放弃类型' and is_deleted = 0 order by dorder asc`
      );
    },

    // 加载用户信息
    loadUserInfo() {
      const fcs = this.changeFcs();
      const oppId = fus.getDetailId();
      const opp = fcs.cqlQuery(
        "xsxx",
        `select ccuser.department from xsxx,ccuser where ccuser.id = xsxx.ownerid and xsxx.id = '${oppId}'`
      );

      if (opp && opp.length > 0) {
        const department = opp[0].department;
        if (department) {
          //this.isOldProcess = this.departmentList.indexOf(department) === -1;
          this.isOldProcess = false;
          if (this.isOldProcess) {
            this.gjxx.xsfl = "热线索";
          }
        }
      }
    },

    // 检查是否显示业主单位字段
    isshowKh() {
      const fcs = this.changeFcs();
      const oppId = fus.getDetailId();
      const opp = fcs.cqlQuery(
        "xsxx",
        `select * from xsxx where id = '${oppId}'`
      );

      if (opp && opp.length > 0) {
        const qryzdw = opp[0].qryzdw;
        if (qryzdw) {
          this.gjxx.qryzdw = qryzdw;
          return false;
        }
      }
      return true;
    },

    // 加载业主单位
    loadKh(query) {
      const fcs = this.changeFcs();
      this.khLoading = true;

      let sql =
        "select id as value, name as label from Account where is_deleted = 0 and recordtype = '2023E465B90CD0EsVM4N'";
      sql +=
        " and id not in ('0012018DCDFCAC74wd6v', '001202307312DF6RbniB', '0012023090D07B4JtAaH')";
      sql += " and ownerid !='0052023A0629C26G0oM2'";

      if (query) {
        sql += ` and name like '%${query}%'`;
      }
      sql += " limit 20";

      this.khOptions = fcs.cqlQuery("Account", sql);
      this.khLoading = false;
    },

    // 新增：加载设计院（查询逻辑和业主单位完全一致）
    loadSjy(query) {
      const fcs = this.changeFcs();
      this.sjyLoading = true;

      let sql =
        "select id as value, name as label from Account where is_deleted = 0 and recordtype = '2023E465B90CD0EsVM4N'";
      sql +=
        " and id not in ('0012018DCDFCAC74wd6v', '001202307312DF6RbniB', '0012023090D07B4JtAaH')";
      sql += " and ownerid !='0052023A0629C26G0oM2'";

      if (query) {
        sql += ` and name like '%${query}%'`;
      }
      sql += " limit 20";

      this.sjyOptions = fcs.cqlQuery("Account", sql);
      this.sjyLoading = false;
    },

    // 加载商机编号
    loadsjbh(query) {
      const fcs = this.changeFcs();
      this.sjbhLoading = true;

      let sql =
        "select sjbh as label, createdate, id as value from Opportunity";
      sql +=
        " where is_deleted = 0 and recordtype in('2024966D8C96587BKjNh','202461107111398AbYVs')";

      if (this.gjxx.qryzdw) {
        sql += ` and enduser = '${this.gjxx.qryzdw}'`;
      }

      if (query) {
        sql += ` and sjbh like '%${query}%'`;
      }
      sql += " limit 20";

      this.sjbhOptions = fcs.cqlQuery("Opportunity", sql);
      this.sjbhLoading = false;
    },

    // 加载商机创建时间
    loadcjsj() {
      const fcs = this.changeFcs();
      if (!this.gjxx.cfsjbh) return;

      const result = fcs.cqlQuery(
        "Opportunity",
        `select DATE_FORMAT(createdate, '%Y-%m-%d %H:%i:%s') AS formatted_date from Opportunity where id = '${this.gjxx.cfsjbh}'`
      );

      if (result && result.length > 0) {
        this.gjxx.cfsjbhcjsj = result[0].formatted_date;
      }
    },

    // 是否放弃切换处理
    handleQrgjChange(value) {
      if (value) {
        // 切换到放弃模式，清空跟进相关字段
        this.gjxx.zzhy = "";
        this.gjxx.qryzdw = "";
        if (this.isOldProcess) {
          this.gjxx.xsfl = "热线索";
        } else {
          this.gjxx.xsfl = "";
        }
      } else {
        // 切换到跟进模式，清空放弃相关字段
        this.gjxx.dqyyselect = "";
        this.gjxx.dqyy = "";
        this.gjxx.cfsjbh = "";
        this.gjxx.cfsjbhcjsj = "";
      }
    },

    handleQryzdwChange() {
        this.gjxx.yhttz = "";
    },

    // 丢弃原因切换处理
    handleDqyyChange(value) {
      if (value !== "其他") {
        this.gjxx.dqyy = "";
      }
      if (value !== "与已建立的商机重复") {
        this.gjxx.cfsjbh = "";
        this.gjxx.cfsjbhcjsj = "";
      }
    },

    // 提交跟进
    handleGjxxSubmit() {
      this.$refs.gjxxFormRef.validate((valid) => {
        if (!valid) {
          this.$message.error("请完善线索跟进信息");
          return;
        }

        const oppId = fus.getDetailId();
        if (!oppId) {
          this.$message.error("未找到线索ID");
          return;
        }

        this.gjxx.id = oppId;
        const result = fco
          .callJava()
          .class("Xsxx")
          .method("genjin")
          .params()
          .map(this.gjxx)
          .send();

        if (result?.data?.code === 200) {
          this.$message.success("跟进成功");
          setTimeout(() => location.reload(), 2000);
        } else {
          this.$message.error(result?.data?.errorMsg || "跟进失败");
          this.loading = false;
        }
      });
    },

    // 提交放弃
    handleGjxxCancel() {
      this.$refs.gjxxFormRef.validate((valid) => {
        if (!valid) {
          this.$message.error("请完善放弃信息");
          this.loading = false;
          return;
        }

        // 处理放弃原因
        if (this.gjxx.dqyyselect === "其他") {
          this.gjxx.dqyy = "其他：" + this.gjxx.dqyy;
        // } else if (this.gjxx.dqyyselect !== "与已建立的商机重复") {
          } else{

          this.gjxx.dqyy = this.gjxx.dqyyselect;
        }

        if (
          this.gjxx.dqyyselect === "与已建立的商机重复" &&
          !this.gjxx.cfsjbh
        ) {
          this.$message.error("请选择重复商机编号");
          this.loading = false;
          return;
        }

        const oppId = fus.getDetailId();
        if (!oppId) {
          this.$message.error("未找到线索ID");
          this.loading = false;
          return;
        }

        this.gjxx.id = oppId;
        this.gjxx.isOldProcess = this.isOldProcess;

        const result = fco
          .callJava()
          .class("Xsxx")
          .method("diuqi")
          .params()
          .map(this.gjxx)
          .send();

        if (result?.data?.code === 200) {
          this.$message.success("放弃成功");
          setTimeout(() => location.reload(), 2000);
        } else {
          this.loading = false;
          this.handleDiuqiError(result);
        }
      });
    },

    // 处理放弃错误
    handleDiuqiError(result) {
      if (
        result?.data?.errorMsg ===
        "线索创建时间早于商机创建时间，请用线索创建商机跟进"
      ) {
        this.$confirm(
          "线索时间创建早于商机创建时间，此条线索视为有效线索，如后期涉及合同绩效分配，按销售管理制度执行",
          "确认关闭",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        ).then(() => {
          this.gjxx.qrdq = "1";
          const retryResult = fco
            .callJava()
            .class("Xsxx")
            .method("diuqi")
            .params()
            .map(this.gjxx)
            .send();

          if (retryResult?.data?.code === 200) {
            this.$message.success("放弃成功");
            setTimeout(() => location.reload(), 2000);
          } else {
            this.loading = false;
            this.$message.error(retryResult?.data?.errorMsg || "放弃失败");
          }
        });
      } else {
        this.loading = false;
        this.$message.error(result?.data?.errorMsg || "放弃失败");
      }
    },

    // 重置线索跟进表单
    handleGjxxReset() {
      this.$refs.gjxxFormRef.resetFields();
      this.gjxx = {
        zzhy: "",
        id: "",
        qrgj: false,
        dqyy: "",
        qryzdw: "",
        dqyyselect: "",
        cfsjbh: "",
        cfsjbhcjsj: "",
        xsfl: "",
        isOldProcess: this.isOldProcess,
        showKhField: this.isshowKh()
      };
      if (this.isOldProcess) {
        this.gjxx.xsfl = "热线索";
      }
    },
    // ========== 商机转换相关方法 ==========
    handleBusinessLineChange(value) {
      // 清空已选择的商机类型
      this.form.sjlx = "";

      // 根据业务线更新商机类型选项
      if (value && this.businessLineToOpportunityType[value]) {
        this.sjlxOptions = this.businessLineToOpportunityType[value].map(
          (item) => ({
            label: item,
            value: item,
          })
        );
      } else {
        this.sjlxOptions = [];
      }
    },
    handleBusinessLineChangeZyt(value) {
      // 清空已选择的商机类型
      this.form.qtyt = "";

      // 根据业务线更新商机类型选项
      if (value && this.businessLineToOpportunityZyt[value]) {
        this.qtytOptions = this.businessLineToOpportunityZyt[value].map(
          (item) => ({
            label: item,
            value: item,
          })
        );
      } else {
        this.qtytOptions = [];
      }
    },

    // 项目类型变化处理
    handleProjectTypeChange(value) {
      if (value !== "国外系统改造") {
        // 清空国外系统相关字段
        this.form.gwkzxtrjyyjxh = "";
        this.form.gwkzxtcj = "";
        this.form.sfzzz = "";
        this.form.pzds = "";
      }
    },

    // 日期验证
    validateDates() {
      // 触发日期字段的验证
      if (this.form.yjccrq && this.form.yjtyrq && this.form.yjhtyjrq) {
        this.$refs.formRef.validateField("yjccrq");
        this.$refs.formRef.validateField("yjtyrq");
        this.$refs.formRef.validateField("yjhtyjrq");
      }
    },

    // 打开原合同台账选择弹窗
    openOriginalContractDialog() {
      this.originalContractDialogVisible = true;
      this.originalContractSearch.keyword = "";
      this.SearchContractLedger("");
    },
    // 重置原合同台账搜索
    resetOriginalContractSearch() {
      this.originalContractSearch.keyword = "";
      this.SearchContractLedger("");
    },
    // 搜索原合同台账
    searchOriginalContracts() {
      let key = (
        this.originalContractSearch.keyword
          ? this.originalContractSearch.keyword
          : ""
      ).trim();
      this.SearchContractLedger(key);
    },
    SearchContractLedger(key) {
      //初始化产品列表
      let _this = this;
      let className = "OpportunityUtils";
      let methodName = "SearchContractLedgerAndZzyh";
      //let key = this.originalContractSearch.keyword?this.originalContractSearch.keyword:"";
      let params = [
        {
          argType: "java.lang.String",
          argValue: key,
        },
        {
          argType: "java.lang.String",
          argValue: this.gjxx.qryzdw,
        },
      ];
      window.$CCDK.CCCommon.post(className, methodName, params).then((res) => {
        console.log("SearchContractLedger Result:", res);
        if (res.result) {
          let resultdata = res.data;
          if (resultdata.sucess) {
            _this.originalContractList = resultdata.data;
          } else {
            _this.originalContractList = null;
            if(resultdata.message=="未查询到匹配的合同台账"){
              this.$message.error(resultdata);
            }else{
              this.$message.error(`查询合同台账业务异常,请联系系统管理员`);
            }
            
          }
        } else {
          this.$message.error(`查询合同台账接口异常,请联系系统管理员`);
        }
      });
    },
    // 选择原合同台账
    handleOriginalContractSelect(row) {
      this.form.yhttz = row.id;
      this.form.yhttzName = row.name;
      this.form.zzhy = row.zzhy;
      this.originalContractDialogVisible = false;
    },
    // 添加产品线
    addProductLine() {
      this.form.cpxxx.push({
        cpx: "", // 产品线
        cpxbm: "", // 产品线编码
        yjqyje: "", // 预计签约金额
        cpx_id: "",
      });
    },
    // 删除产品线
    deleteProductLine(index) {
      this.form.cpxxx.splice(index, 1);
    },
    // 处理金额输入
    handleAmountInput(index, value) {
      if (value) {
        // 限制两位小数
        //const regex = /^\d+(\.\d{1,2})?$/;

        //const formattedValue = parseFloat(value).toFixed(2);
        this.form.cpxxx[index].yjqyje = Math.floor(value * 100) / 100;
      }
    },
    // 打开产品线选择弹窗
    openProductDialog(index) {
      this.currentEditIndex = index;
      this.productDialogVisible = true;
      this.productSearch.keyword = "";

      this.productList = this.mockProductData;
    },
    SearchProductLine() {
      //初始化产品列表
      let _this = this;
      let className = "OpportunityUtils";
      let methodName = "SearchProductLine";
      //let detilid = window.$CCDK.CCDetail.getDetailId();
      let params = [];
      window.$CCDK.CCCommon.post(className, methodName, params).then((res) => {
        console.log("SearchProductLine Result:", res);
        if (res.result) {
          let resultdata = res.data;
          if (resultdata.sucess) {
            _this.mockProductData = resultdata.data;
          } else {
            this.$message.error(`查询产品线业务异常,请联系系统管理员`);
          }
        } else {
          this.$message.error(`查询产品线接口异常,请联系系统管理员`);
        }
      });
    },
    // 选择产品线（点击行直接选择）
    handleProductSelect(row) {
      if (this.currentEditIndex !== -1) {
        this.form.cpxxx[this.currentEditIndex].cpx = row.name;
        this.form.cpxxx[this.currentEditIndex].cpx_id = row.id;
        this.form.cpxxx[this.currentEditIndex].cpxbm = row.code;
        this.productDialogVisible = false;
        this.currentEditIndex = -1;

        // 可选：显示选择成功提示
        //this.$message.success(`已选择产品线: ${row.name}`);
      }
    },
    // 搜索产品线
    searchProducts() {
      const keyword = this.productSearch.keyword.trim();
      if (!keyword) {
        this.productList = this.mockProductData;
        return;
      }

      this.productList = this.mockProductData.filter(
        (item) =>
          item.name.includes(keyword) ||
          item.code.includes(keyword) ||
          item.zzhyx.includes(keyword)
      );
    },
    // 重置搜索
    resetProductSearch() {
      this.productSearch.keyword = "";
      this.productList = this.mockProductData;
      this.selectedProduct = null;
    },
    // 选择产品线
    selectProduct(row) {
      this.selectedProduct = row;
    },
    // 确认选择产品线
    confirmProductSelection() {
      if (this.selectedProduct && this.currentEditIndex !== -1) {
        this.form.cpxxx[this.currentEditIndex].cpx = this.selectedProduct.name;
        this.form.cpxxx[this.currentEditIndex].cpxbm =
          this.selectedProduct.code;
        this.productDialogVisible = false;
        this.selectedProduct = null;
        this.currentEditIndex = -1;
      }
    },
    validateProductLines() {
      // 检查至少有一条产品线数据
      if (!this.form.cpxxx || this.form.cpxxx.length === 0) {
        this.$message.error("请至少添加一条产品线数据");
        return false;
      }

      // 检查每条产品线都有金额
      const hasEmptyAmount = this.form.cpxxx.some(
        (item) =>
          !item.yjqyje || item.yjqyje === "" || isNaN(Number(item.yjqyje))
      );

      if (hasEmptyAmount) {
        this.$message.error("请填写所有产品线的预计签约金额");
        return false;
      }

      return true;
    },
    // 处理厂家变更：清空型号和其他字段
  handleGwkzxtcjChange() {
    this.form.gwkzxtrjyyjxh = [];
    this.form.gwkzxtrjyyjxhOther = "";
    this.form.gwkzxtcjOther = "";
  },
  // 处理型号变更：若未选「其他」则清空其他型号字段
  handleGwkzxtrjyyjxhChange(newVal) {
    if (!newVal.includes("其他")) {
      this.form.gwkzxtrjyyjxhOther = "";
    }
  },
    // 提交表单
    // 1. 在submitForm方法中新增校验逻辑（插入到xszsjSubmit调用前）
submitForm() {
  this.loading = true;
  if (!this.gjxx.qrgj) {
    if (this.gjxx.xsfl === "" || this.isEmpty(this.gjxx.xsfl)) {
      this.$message.error("请选择线索分类");
      this.loading = false;
      return;
    }
    if (this.gjxx.xsfl === "热线索") {
      console.log("线索分类是热线索",this.isOldProcess);
      if (this.isOldProcess) {
        console.log("handleGjxxSubmit");
        this.handleGjxxSubmit();
      } else {
        // ========== 新增校验逻辑开始 ==========
        // 主业态选择国产化时校验其他业态
        if (this.form.zyt === "国产化") {
          // 处理其他业态数据（兼容数组/字符串格式）
          const qtytList = Array.isArray(this.form.qtyt) 
            ? this.form.qtyt 
            : (this.form.qtyt ? this.form.qtyt.split(',') : []);
          
          // 去除空格并检查是否包含指定选项
          const hasGuoChanHuaTiDai = qtytList.some(item => item.trim() === "国产化替代");
          const has100GuoChanHua = qtytList.some(item => item.replace(/\s+/g, '') === "100%国产化");
          
          if (!hasGuoChanHuaTiDai && !has100GuoChanHua) {
            this.$alert('其他业态请选择"100%国产化"或/且"国产化替代"', '校验提示', {
              confirmButtonText: '确定',
              type: 'error'
            });
            this.loading = false;
            return;
          }// 新增国外系统字段必填校验
        if (this.showForeignSystemField) {
          if (!this.form.gwkzxtcj) {
            this.$message.error("请选择国外控制系统厂家");
            this.loading = false;
            return;
          }
          if (this.form.gwkzxtcj === "其他" && !this.form.gwkzxtcjOther) {
            this.$message.error("请输入其他厂家名称");
            this.loading = false;
            return;
          }
          if (!this.form.gwkzxtrjyyjxh || this.form.gwkzxtrjyyjxh.length === 0) {
            this.$message.error("请选择国外控制系统软件硬件型号");
            this.loading = false;
            return;
          }
          if (this.form.gwkzxtrjyyjxh.includes("其他") && !this.form.gwkzxtrjyyjxhOther) {
            this.$message.error("请输入其他型号");
            this.loading = false;
            return;
          }
        }
        }
        // ========== 新增校验逻辑结束 ==========

        if (this.form.zzhy != this.gjxx.zzhy) {
            this.$message.error("请检查页面填写的装置行业是否一致。");
            this.loading = false;
            return;
        }

        console.log("xszsjSubmit");
        this.xszsjSubmit();
      }
    } else {
      console.log("handleGjxxSubmit");
      this.handleGjxxSubmit();
    }
  } else {
    console.log("handleGjxxCancel");
    this.handleGjxxCancel();
  }
},
    xszsjSubmit() {
      let _this = this;
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          console.log("表单数据:", this.form);
          if (!this.validateProductLines()) {
            this.loading = false;
            return false;
          }
          if (!this.validateDateOrder()) {
            this.loading = false;
            return false;
          }

          let className = "OpportunityUtils";
          let methodName = "ConversionOpportunityXSYZ";
          let detilid = window.$CCDK.CCDetail.getDetailId();
          let params = [
            {
              argType: "java.lang.String",
              argValue: detilid,
            },
            {
              argType: "java.lang.String",
              argValue: JSON.stringify(this.form),
            },
            {
              argType: "java.lang.String",
              argValue: JSON.stringify(this.gjxx),
            },
          ];
          window.$CCDK.CCCommon.post(className, methodName, params).then((res) => {
            console.log("ConversionOpportunityXSYZ Result:", res);
            if (res.result) {
              let resultdata = res.data;
              if (resultdata.sucess) {
                _this.$message.success("商机转换成功！");
                setTimeout(() => {
                  window.location.reload();
                }, 1500);
              } else {
                _this.$message.error(`商机转换失败: ${resultdata.message}`);
                _this.loading = false;
              }
            } else {
              _this.$message.error("商机转换接口异常，请联系系统管理员！");
              _this.loading = false;
            }
          });
        } else {
          this.loading = false;
          this.$message.error("表单验证失败，请检查必填项！");
        }
      });
    },
    validateDateOrder() {
      if (!this.form.yjhtyjrq || !this.form.yjccrq || !this.form.yjtyrq) {
        return true;
      }
      const handoverDate = new Date(this.form.yjhtyjrq);
      const factoryDate = new Date(this.form.yjccrq);
      const operationDate = new Date(this.form.yjtyrq);

      if (handoverDate >= factoryDate) {
        this.$message.error("预计合同移交日期必须早于预计出厂日期");
        return false;
      }
            if (factoryDate >= operationDate) {
        this.$message.error("预计出厂日期必须早于预计投运日期");
        return false;
      }
      return true;
    },

    resetForm() {
      this.$refs.formRef.resetFields();
    },
    
    isEmpty(val) {
      return val === null || val === undefined || val === "";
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
          return fco.open().update(table).set().list(list).execute();
        },
        insert(table, one) {
          return fco.open().insert(table).value(one).execute();
        },
        delete(table, ids) {
          return fco.open().delete(table).ids(ids).execute();
        },
      };
    },
  },
};
</script>
<style lang="scss" scoped>
.opportunity-form {
  padding: 8px;
  background: #fff;
}

.form-section {
  margin-bottom: 30px;
  padding: 5px 20px;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
}

.form-section h3 {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e6e6e6;
  color: #333;
}

.table-header-actions {
  margin-bottom: 16px;
  text-align: left;
}

.delete-btn {
  width: 80px;
}

.form-actions {
  text-align: center;
  margin-top: 30px;
}

.el-row {
  margin-bottom: 20px;
}

.el-row:last-child {
  margin-bottom: 0;
}

// 弹窗搜索区域样式
.dialog-search {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

// 产品线选择输入框样式
.product-select-input {
  cursor: pointer;

  .el-input__inner {
    cursor: pointer;
    background-color: #f5f7fa;

    &:hover {
      border-color: #c0c4cc;
    }
  }
}

// 弹窗容器样式 - 简化版本
::v-deep .product-dialog {
  .el-dialog {
    // 移除固定高度，让内容自适应
    .el-dialog__body {
      padding: 20px;
    }
  }
}

// 查找字段样式
.lookup-field {
  cursor: pointer;

  .el-input__inner {
    cursor: pointer;
    background-color: #f5f7fa;
  }

  .el-input-group__append {
    cursor: pointer;
    background-color: #f5f7fa;

    .el-icon-search {
      color: #909399;
    }

    &:hover {
      background-color: #ebeef5;
    }
  }
}

// 表格样式优化
::v-deep .el-table {
  .el-table__header-wrapper,
  .el-table__body-wrapper {
    .el-table__cell {
      padding: 8px 0;
    }
  }

  .el-input {
    .el-input__inner {
      border: none;
      background: transparent;
      padding: 0 8px;

      &:focus {
        background: #fff;
        border: 1px solid #409eff;
      }
    }

    .el-input.is-disabled .el-input__inner {
      background-color: #f5f7fa;
      border-color: #e4e7ed;
      color: #606266;
      cursor: not-allowed;
    }
  }

  .el-table__body tr:hover > td {
    background-color: #f5f7fa;
    cursor: pointer;
  }

  .el-table__body tr.current-row > td {
    background-color: #ecf5ff;
  }
}

.el-form-item {
  margin-bottom: 5px;
}

// 修复弹窗层级问题
::v-deep .el-dialog__wrapper {
  z-index: 2000 !important;
}

::v-deep .v-modal {
  z-index: 1999 !important;
}
</style>