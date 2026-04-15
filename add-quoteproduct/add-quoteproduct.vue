<template>
  <div class="quoteproduct" v-loading="loadloading" :element-loading-text="loadtext" v-hello>
    <el-row
      style="margin: 12px 0 0 0;line-height: 36px;font-size: 16px;padding-left: 12px;text-align: left;background-color:#f3f7ff;color: #080707;font-weight: 700;">报价信息</el-row>
    <el-row :gutter="10"
      style="margin-bottom: 10px;padding-left: 20px;margin-top: 10px;text-align: left;font-size: 13px;">
      <span>
        产品线：
        <el-select v-model="cpx" clearable size="small" placeholder="请选择" @input="cpxhandlerChange($event, '')">
          <el-option v-for="item in cpxoptions" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </span>
      <span style="padding-left: 100px;">
        价格手册：
        <el-select v-model="value" clearable size="small" placeholder="请选择">
          <el-option v-for="item in jgscoptions" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
      </span>
      <span style="padding-left: 30px;">
        当前产品线税率：
        <el-input type="text" size="small" style="width: 60px;" v-model="cpxslvalue" :disabled="true"></el-input>
      </span>
      <span style="padding-left: 100px;">
        <el-button circle size="small" @click="refresh" icon="el-icon-refresh" v-if="isLocalhost()"></el-button>
        <el-button type="primary" size="small" @click="save()">保存</el-button>
        <el-button type="primary" size="small" @click="qx()">取消</el-button>
      </span>
    </el-row>
    <el-row style="margin-bottom: 10px;padding-left: 20px;text-align: left;background-color:#f3f7ff;font-size: 16px;">
      报价单明细
    </el-row>
    <el-row :gutter="10" style="margin-bottom: 10px;">
      <el-col :span="24">
        <el-table :data="tableData" ref="xTable" style="width: 100%;font-size: 12px;" fixed stripe border height="60vh"
          :edit-config="{ trigger: 'click', mode: 'row' }" :row-style="{ height: '40px' }"
          :cell-style="{ padding: '0px' }">
          <el-table-column type="index" align="center"></el-table-column>
          <el-table-column label="序号" width="80" align="center">
            <template slot-scope="scope">
              <el-input size="small" type="number" v-model="scope.row.xuhao" @input="xhInput(scope.row);"
                @blur="changeOrder" v-if="scope.row.removable"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="47" align="center">
            <template slot-scope="scope">
              <el-button v-if="scope.row.removable" @click.native.prevent="deleteRow(scope.$index, tableData, scope.row)"
                type="text" size="small">
                删除
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="非标类型" prop="fblx" width="120">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-select :disabled="scope.row.disabled" v-model="scope.row.fblx" size="mini" placeholder="请选择"  @change="fblxChange(scope.row,scope.$index)">
                <el-option v-for="item in fblxoptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
              <!-- <el-input v-model="scope.row.fblx"></el-input> -->
            </template>
          </el-table-column>
          <!-- <el-table-column label="是否非标" prop="sffbwl" width="80" align="center"  >
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-checkbox v-model="scope.row.sffbwl" @change="sffbwlChange(scope.row)"
                :disabled="scope.row.disabled"></el-checkbox>
            </template>
          </el-table-column> -->
          <el-table-column label="物料描述" prop="cpname" width="200">
            <template slot-scope="scope"><b v-test="scope"></b>
              <!-- <el-input prefix-icon="el-icon-search" size="small" v-model="scope.row.cpname" @focus="cpTableVisible(scope.row)"></el-input> -->
              <span style="width:5%;color:red;">*</span>
              <el-input v-if="scope.row.sffbwl" placeholder="请输入内容" v-model="scope.row.cpname" size="small" clearable
                style="width:95%;" @input="cpnameInput(scope.$index);">
              </el-input>
              <el-autocomplete v-else v-model="scope.row.cpname" size="small" :fetch-suggestions="querySearch"
                placeholder="请选择物料" @select="((item) => handleSelect(item, scope.$index))" popper-class="cpwl"
                ref="autocomplete" style="width:95%;" @input="cpnameInput(scope.$index);">
                <i slot="suffix" class="el-icon-search" style="margin-top:10px;cursor:pointer;"
                  @click="cpTableVisible(scope.row, scope.$index);"></i>
                <template slot-scope="{ item }">
                  <div><b>物料编码：</b>{{ item.cp_wlh }}，<b>型号：</b>{{ item.cp_xh }}，<b>物料描述：</b>{{ item.cp_wlms }}<b>规格：</b>{{
                    item.cp_gg }}</div>
                </template>
              </el-autocomplete>
            </template>
          </el-table-column>
          <el-table-column label="型号" prop="wlxh" width="130">
            <template slot-scope="scope"><b v-test="scope"></b>
              <!--<span style="width:5%;color:red;" v-if="scope.row.sffbwl && scope.row.wlbm=='9000000005'">*</span>-->
              <span style="width:5%;color:white;">*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.wlxh"
                :disabled="!scope.row.sffbwl"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="物料编码" prop="wlbm" width="140">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;" v-if="scope.row.sffbwl">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-select v-model="scope.row.wlbm" style="width:90%;" clearable size="small" placeholder="请选择"
                :disabled="scope.row.sffbwl" v-if="scope.row.sffbwl">
                <el-option v-for="item in wlbmoptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
              <el-input type="text" size="small" v-model="scope.row.wlbm" :disabled="true" style="width:90%;" 
                v-else></el-input>
            </template>
          </el-table-column>
          <el-table-column width="150">
            <template slot="header">
              <div style="text-align: left;">询价单</div>
            </template>
            <template slot-scope="scope">
              <!-- <el-row v-if="scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006'"> -->
              <el-row v-if="isUpdateXjd(scope.row)">
                <el-col :span="2">
                  <el-link type="danger" :underline="false">*</el-link>
                </el-col>
                <el-col :span="22">
                  <el-upload v-if="scope.row.xjdfjList.length == 0" :action="bjcp.file.action" :show-file-list="false"
                    :headers="bjcp.file.headers" :before-upload="beforeUpload" :on-success="uploadSuccess"
                    :data="bjcp.file.data">
                    <el-link slot="trigger" type="primary" title="点击上传" :underline="false" icon="el-icon-upload"
                      @click="bjcp.file.index = scope.$index;">点击上传</el-link>
                  </el-upload>
                  <el-row v-if="scope.row.xjdfjList.length > 0">
                    <el-col :span="20" style="overflow: hidden;white-space: nowrap;text-overflow:ellipsis;">
                      <el-link type="primary" :title="'点击下载 ' + scope.row.xjdfjList[0].filename"
                        @click="downloadFile(scope.row.xjdfj);">{{ scope.row.xjdfjList[0].filename }}</el-link>
                    </el-col>
                    <el-col :span="4">
                      &nbsp;
                      <el-link type="danger" :underline="false" title="点击删除" icon="el-icon-delete"
                        @click="removeFile(scope.row);"></el-link>
                    </el-col>
                  </el-row>
                </el-col>
              </el-row>
            </template>
          </el-table-column>
          <el-table-column label="产品ID" prop="cpid" width="120" size="small" v-model="scope.row.cpid"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="明细ID" prop="mxid" width="120" size="small" v-model="scope.row.mxid"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="价格手册ID" prop="jgscid" width="120" size="small" v-model="scope.row.jgscid"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="价格手册条目ID" prop="jgsctmid" width="120" size="small" v-model="scope.row.jgsctmid"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="价格手册条目币种" prop="currency" width="120" size="small" v-model="scope.row.currency"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="价格手册条目单价" prop="jgsctmdj" width="120" size="small" v-model="scope.row.jgsctmdj"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="采购类型" prop="cglx" width="120" size="small" v-model="scope.row.cglx"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="设备类型" prop="sblx" width="120" size="small" v-model="scope.row.sblx"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="优选信息" prop="yxxx" width="120" size="small" v-model="scope.row.yxxx"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="实时成本" prop="sscb" width="120" size="small" v-model="scope.row.sscb"
            show-overflow-tooltip="true" v-if="false" />
            <el-table-column label="实时成本" prop="btj" width="120" size="small" v-model="scope.row.btj"
            show-overflow-tooltip="true" v-if="false" />
            <el-table-column label="实时成本" prop="nhj" width="120" size="small" v-model="scope.row.nhj"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="实际报价" prop="xsjg" width="85">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;" v-if="!scope.row.sffbwl && sfcplht1">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.xsjg"
                @input="xsjghandlerChange($event, scope.row)"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="数量" prop="sl" width="75">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;">*</span>
              <el-input size="small" style="width:90%;" v-model="scope.row.sl"
                @input="slInput(scope.row, scope.$index);" type="number"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="报价合计" width="85">
            <template slot-scope="scope">
              {{ calcBjhje(scope.row) }}
            </template>
          </el-table-column>
          <el-table-column label="产品线" prop="mxcpx" width="200">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-select v-model="scope.row.mxcpx" clearable size="small" placeholder="请选择"
                @input="cpxhandlerChange($event, scope.row)">
                <el-option v-for="item in cpxoptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="产品线id" prop="mxcpxid" width="120" size="small" v-model="scope.row.mxcpxid"
            show-overflow-tooltip="true" v-if="false" />
          <el-table-column label="工期" prop="mxgq" width="105" v-if="false">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-input type="text" size="small" v-model="scope.row.mxgq"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="表价" prop="dj" width="95">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-input type="text" size="small" v-model="scope.row.dj" :disabled="true"></el-input>
            </template>
          </el-table-column>

          <el-table-column label="采购周期(天)" prop="cgzq" width="100">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;">*</span>
              <el-input type="text" style="width:90%;" size="small" :disabled="!scope.row.sffbwl"
                v-model="scope.row.cgzq"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="含税采购价" prop="hscgj" width="90">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl || !scope.row.isEdit || !isEditHscgj(scope.row)">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <!-- <el-input type="text" style="width:90%;" size="small" v-model="scope.row.hscgj"
                :disabled="!scope.row.sffbwl"
                @input="hscgjhandlerChange($event, scope.row)"></el-input>  -->
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.hscgj"
                :disabled="isEditHscgj(scope.row)" @input="hscgjhandlerChange($event, scope.row)"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="税率(%)" prop="wlsl">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;" v-if="scope.row.sffbwl">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.wlsl"
                :disabled="!scope.row.sffbwl"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="折扣比例(%)" prop="zkbl" width="95">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-input type="text" size="small" v-model="scope.row.zkbl" :disabled="true"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="说明" prop="sm" v-if="false">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-input type="text" size="small" v-model="scope.row.sm"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="非标产品名称" prop="fbcpmc" width="100" v-if="false">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-input type="text" size="small" v-model="scope.row.fbcpmc"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="规格" prop="wldx">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006' || scope.row.wlbm == '1200551018' || scope.row.wlbm == '1200551017')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.wldx"
                :disabled="!scope.row.sffbwl"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="预付款金额" prop="yfkje">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.yfkje"
                :disabled="!scope.row.sffbwl || (scope.row.wlbm != '9000000005' && scope.row.wlbm != '9000000006')"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="发货款金额" prop="fhkje">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.fhkje"
                :disabled="!scope.row.sffbwl || (scope.row.wlbm != '9000000005' && scope.row.wlbm != '9000000006')"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="开箱验收款金额" prop="kxyskje">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.kxyskje"
                :disabled="!scope.row.sffbwl || (scope.row.wlbm != '9000000005' && scope.row.wlbm != '9000000006')"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="系统投运款金额" prop="xttykje">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.xttykje"
                :disabled="!scope.row.sffbwl || (scope.row.wlbm != '9000000005' && scope.row.wlbm != '9000000006')"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="最终验收款金额" prop="zzyskje">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.zzyskje"
                :disabled="!scope.row.sffbwl || (scope.row.wlbm != '9000000005' && scope.row.wlbm != '9000000006')"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="质保款金额" prop="zbkje">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;"
                v-if="scope.row.sffbwl && (scope.row.wlbm == '9000000005' || scope.row.wlbm == '9000000006')">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.zbkje"
                :disabled="!scope.row.sffbwl || (scope.row.wlbm != '9000000005' && scope.row.wlbm != '9000000006')"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="单位" prop="wldw">
            <template slot-scope="scope"><b v-test="scope"></b>
              <span style="width:5%;color:red;" v-if="scope.row.sffbwl">*</span>
              <span style="width:5%;color:white;" v-else>*</span>
              <el-input type="text" style="width:90%;" size="small" v-model="scope.row.wldw"
                :disabled="!scope.row.sffbwl"></el-input>
            </template>
          </el-table-column>
          <el-table-column label="是否甲控" prop="sfjk" width="80">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-select v-model="scope.row.sfjk" clearable size="small" placeholder="-无-"
                @change="changeSfjk(scope.row);">
                <el-option v-for="item in jkoptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="是否备件" prop="sfbj" width="80">
            <template slot-scope="scope"><b v-test="scope"></b>
              <el-select v-model="scope.row.sfbj" clearable size="small" placeholder="-无-">
                <el-option v-for="item in jkoptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="物料组" prop="wlz" width="80" size="small" show-overflow-tooltip="true" />
          <el-table-column label="外购品类型" prop="wgplx" width="120" size="small" show-overflow-tooltip="true" />
          
        </el-table>
      </el-col>
    </el-row>
    <el-row style="text-align: left;" v-if="false">
      <template #default>
        <el-button type="primary" size="small" @click="addRows()">增加一行</el-button>
      </template>
    </el-row>
    <!-- 查找产品弹窗 -->
    <el-dialog title="添加产品" :visible.sync="cpPart" :close-on-click-modal="false" width="80%" :destroy-on-close="false"
      :append-to-body="true">
      <el-row :gutter="20">
        <!-- <el-col :span="2" class="quote-searchBox">
          产品系列
        </el-col> -->
        <el-col :span="2" class="quote-searchBox">
          数据类型
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-select v-model="cpxlvalue" clearable placeholder="请选择" size="small" style="width:100%;" @change="cpClear">
            <el-option v-for="item in cpoptions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="2" class="quote-searchBox">
          物料编码
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-input v-model="cppart_wlh" size="small"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox">
          物料名称
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-input v-model="cppart_wlms" size="small"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue != '培训物料'">
          型号
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue != '培训物料'">
          <el-input v-model="ccpart_wlxh" size="small"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox"
          v-if="this.cpxlvalue != '培训物料' && this.cpxlvalue != '打包物料' && this.cpxlvalue != '整机物料'">
          规格
        </el-col>
        <el-col :span="6" class="quote-searchBox"
          v-if="this.cpxlvalue != '培训物料' && this.cpxlvalue != '打包物料' && this.cpxlvalue != '整机物料'">
          <el-input v-model="cppart_wlgg" size="small"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          培训形式
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          <el-select v-model="pxxsvalue" clearable placeholder="请选择" size="small" style="width:100%;">
            <el-option v-for="item in pxxstions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          课程时长
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          <el-input v-model="cppart_kcsc" size="small" type="number"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          食宿
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          <el-select v-model="ssvalue" clearable placeholder="请选择" size="small" style="width:100%;">
            <el-option v-for="item in sstions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          课程体系
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          <el-select v-model="kctxvalue" clearable placeholder="请选择" size="small" style="width:100%;">
            <el-option v-for="item in kctxtions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          课程编码
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '培训物料'">
          <el-input v-model="kcbmvalue" size="small"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '标准物料'">
          设备类型
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '标准物料'">
          <el-select v-model="cpsblxvalue" clearable placeholder="请选择" size="small" style="width:100%;">
            <el-option v-for="item in cpsblxtions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '打包物料'">
          选型说明
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '打包物料'">
          <el-input v-model="xxsmvalue" size="small"></el-input>
        </el-col>
        <el-col :span="2" class="quote-searchBox" v-if="this.cpxlvalue == '整机物料'">
          项目类型
        </el-col>
        <el-col :span="6" class="quote-searchBox" v-if="this.cpxlvalue == '整机物料'">
          <el-select v-model="cpxmlxvalue" clearable placeholder="请选择" size="small" style="width:100%;">
            <el-option v-for="item in cpxmlxtions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="2" class="quote-searchBox">
          可销售性
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-select v-model="cpkxsxvalue" clearable placeholder="请选择" size="small" style="width:100%;">
            <el-option v-for="item in cpkxsxtions" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-col>
        <!-- <el-col :span="2" class="quote-searchBox">
          可销售性
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-input v-model="cp_kxsx" size="small"></el-input>
        </el-col> -->
        <!-- <el-col :span="2" class="quote-searchBox">
          物料编码
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-input v-model="cppart_wlh" size="small" @input="pasteWl"></el-input>
        </el-col> -->
        <!-- <el-col :span="2" class="quote-searchBox">
          物料型号
        </el-col>
        <el-col :span="6" class="quote-searchBox">
          <el-input v-model="ccpart_wlxh" size="small"></el-input>
        </el-col> -->
        <el-col :span="6" class="quote-searchBox">
          <el-button size="small" type="primary" @click="cpSearch">搜索</el-button>
          <el-button size="small" type="primary" @click="cpClear">清空</el-button>
          <el-button @click="cancelSelectCp" size="small">取消</el-button>
          <el-button type="primary" @click="confirmSelectCp" size="small">确定</el-button>
        </el-col>
        <el-col style="padding:1em;">
          <el-table ref="multipleTable" :data="cppartData" tooltip-effect="dark" style="width: 100%" height="350" border
            @selection-change="selectionLineChangeHandle" v-loading="loadloading">
            <el-table-column type="selection" align="center" width="55">
            </el-table-column>
            <el-table-column type="index" label="序号" align="center" width="50"></el-table-column>
            <el-table-column prop="cp_wlms" label="物料描述">
              <template #default="{ row }">
                <span style="color: #006dcc;font-size: 14px;cursor:pointer;">{{ row.cp_wlms }} </span>
              </template>
            </el-table-column>
            <el-table-column prop="cp_wlh" label="物料编码" width="150"> </el-table-column>
            <el-table-column prop="cp_cpdj" label="产品定价" v-if="false"> </el-table-column>
            <el-table-column prop="cp_sfyx" label="是否优选？" v-if="false" width="100" align="center"> </el-table-column>
            <el-table-column prop="cp_kxsx" label="可销售性" width="100" align="center"> </el-table-column>
            <el-table-column prop="cp_jmbjg" label="价格手册表价" width="120"> </el-table-column>
            <el-table-column prop="cp_cgzq" label="采购周期" v-if="false" width="100"> </el-table-column>
            <el-table-column prop="cp_currency" label="价格手册币种" v-if="false"> </el-table-column>
            <el-table-column prop="cp_cglx" label="采购类型" v-if="false"> </el-table-column>
            <el-table-column prop="cp_sblx" label="设备类型" v-if="false"> </el-table-column>
            <el-table-column prop="cp_yxxx" label="优选信息" v-if="false"> </el-table-column>
            <el-table-column prop="cp_sscb" label="实时成本" v-if="false"> </el-table-column>
            <el-table-column prop="cp_xh" label="型号" v-if="true" width="150"> </el-table-column>
            <el-table-column prop="cp_dx" label="规格" v-if="false"> </el-table-column>
            <el-table-column prop="cp_dw" label="单位" v-if="true" width="100"> </el-table-column>
            <el-table-column prop="cp_gg" label="规格" v-if="true" width="150"> </el-table-column>
            <el-table-column prop="cp_xxsm" label="选型说明" v-if="true" width="150"> </el-table-column>
          </el-table>
        </el-col>
        <el-col style="padding:1em;">
          <el-pagination background layout="total, prev, pager, next" :total="bjcp.total" :page-size="bjcp.size"
            :pager-count="11" :page-sizes="[100, 150, 200, 250, 300]" :current-page.sync="bjcp.current"
            @current-change="nextPage" @size-change="changeSize">
            <el-input-number size="small" v-model="bjcp.size" controls-position="right" :min="1" :step="1"
              :max="bjcp.total" @change="changeSize" v-if="false">
            </el-input-number>
            <el-link type="info" :underline="false">&nbsp;条/页</el-link>
          </el-pagination>
        </el-col>
      </el-row>
      <span slot="footer" class="dialog-footer">
        <!-- <el-button @click="cancelSelectCp" size="small">取消</el-button>
        <el-button type="primary" @click="confirmSelectCp" size="small">确定</el-button> -->
      </span>
    </el-dialog>
    <slot></slot>
  </div>
</template>
<script>
import axios from "../../utils/http";
import { fccopen as fco } from "../../utils/fccopen";
import { fengerUtils as fus } from "../../utils/fengerUtils";

export default {
  name: "add-quoteproduct",
  props: {
    elePropObj: {
      type: Object,
      default: () => ({ username: "lijun1@cloudcc.com", password: "cloudcc2022", dialogTitle: "添加报价产品" }),
      // default: () => ({ username: "sandbox.dev@hollysys.com", password: "Admin2023!", dialogTitle: "添加报价产品" }),
    },
    eleEventObj: {
      type: Object,
      default: () => ({}),
    },
  },
  directives: {
    hello: {
      inserted: function () {
        console.warn("Hello fenger !");
      },
    }
  },
  data() {
    return {
      loadtext: "",
      bjcp: {
        base: {},
        user: {},
        pasteText: "",
        size: 200,
        total: 10,
        current: 1,
        file: {
          headers: {
            Accesstoken: "123"
          },
          action: "/api/file/upload",
          data: {
            fileName: "",
            groupid: "",
            libid: "",
            parentid: "",
            isFromEmail: "",
          },
          index: -1,
        },
      },
      notInitEmpty: true,
      sfbcht: false,
      sfkrht: false,
      xsjgReq: false,
      empty: {
        xuhao: 99999999,
        removable: true,
        wlbm: "",
        "cpname": "",
        "cpid": "",
        "xsjg": "",
        "sl": "",
        "mxid": "",
        "hscgj": "",
        "cgzq": "",
        "mxcpx": "",
        "mxcpxid": "",
        "mxgq": "",
        "sffbwl": false,
        isEdit: false,
        xjdfj: "",
        xjdfjList: [],
      },
      reqFields: [
        ['cpname', 'sl', 'cgzq'],
        ['cpname', 'sl', 'cgzq', 'wlxh', 'wlbm', 'hscgj', 'wlsl', 'wldx', 'wldw'],
      ],
      orderNo: 10,
      cpx: "",
      mxcpx: "",
      mxgq: "",
      part_khmc: "",
      cpPart: false,
      rowData: [],
      rowIndex: -1,
      jgscoptions: [],
      value: '01s00000000000000001',
      cpxslvalue: '',
      tableData: [],
      cppartData: [],
      deletemxids: '',
      cpoptions: [],
      cpxoptions: [],
      cpxlvalue: '',
      sfyxvalue: '',
      pxxsvalue: '',
      pxxstions: [],
      kctxvalue: '',
      kctxtions: [],
      ssvalue: '',
      sstions: [],
      kcbmvalue: '',
      cpsblxtions: [],
      xxsmvalue: '',
      cpxmlxvalue: '',
      cpxmlxtions: [],
      cpkxsxvalue: '',
      cpkxsxtions: [],
      cpsblxvalue: '',
      cppart_wlms: '',
      cp_kxsx: "",
      cppart_wlh: '',
      ccpart_wlxh: "",
      cppart_kcsc: '',
      cppart_wlgg: '',
      sfcplht: '',
      sfcplht1: false,
      zhte: '',
      keyword: '',
      dataonLineListSelections: [],
      cpxsldata: [],
      cpxgqdata: [],
      jkoptions: [{
        value: '是',
        label: '是'
      }, {
        value: '否',
        label: '否'
      }],
      wlbmoptions: [{
        value: '9000000005',
        label: '9000000005'
      }, {
        value: '9000000006',
        label: '9000000006'
      }],
      fblxoptions:[{
        value: '工程非标物料',
        label: '工程非标物料',
      },{
        value: '仪表非标物料',
        label: '外购非标仪表',
      }],
      sjlx:'',
      loadloading: false,
      componentInfo: {
        component: "add-quoteproduct",
        compName: "添加报价产品",
        icon: "#icon-anniu",
        sort: 1,
        bizType: "自定义组件",
        compDesc: "添加报价产品",

        category: "private",
      },
      style: {
        unit: "px",
        width: 1200,
        height: 800,
        top: 0,
        left: 0,
        rotate: 0,
        opacity: 1,
      },
      styleOption: {
        unit: {
          lable: "单位",
          type: "option",
          options: [
            {
              value: "px",
              label: "像素",
            },
            {
              value: "%",
              label: "百分比",
            },
            {
              value: "hw",
              label: "视口",
            },
          ],
        },
        width: {
          lable: "宽",
          type: "input",
          inputType: "number",
        },
        height: {
          lable: "高",
          type: "input",
          inputType: "number",
        },
        top: {
          lable: "y 坐标",
          type: "input",
          inputType: "number",
        },
        left: {
          lable: "x 坐标",
          type: "input",
          inputType: "number",
        },
      },
      propObj: {
        id: "",
        pageApi: "createPage",
        defaultValue: "自定义组件",
        type: "primary",
        fontSize: 16,
        username: "lijun1@cloudcc.com",
        password: "cloudcc2022",
        dialogTitle: "添加报价产品",
        functionContent: `function test(conext,value) {
        let requestParams = {
          className: "", // 类名 string
          methodName: "", // 方法名 string
          params: [], // 请求参数
        };
        return requestParams;
      }`,
        handleComponentId: "",
        axiosAddres: "https://ap1.apis.cloudcc.cn/api/openCall/common",
        // axiosAddres: "https://sandbox.apis.cloudcc.cn/api/openCall/common",
        className: "",
      },
      // 属性标签页
      propOption: {
        className: {
          lable: "tailwind样式，'cc-'开头,多个空格隔开",
          type: 'input'
        },
        dialogTitle: {
          lable: "弹窗标题",
          type: 'input'
        },
        username: {
          lable: "管理员账号",
          type: 'input'
        },
        password: {
          lable: "管理员密码",
          type: 'input'
        },
        defaultValue: {
          lable: '默认值',
          type: 'defaultValueInput'
        },
        type: {
          lable: '主题',
          type: 'option',
          options: [
            {
              value: 'primary',
              label: 'primary'
            },
            {
              value: 'success',
              label: 'success'
            },
            {
              value: 'info',
              label: 'info'
            },
            {
              value: 'warning',
              label: 'warning'
            },
            {
              value: 'danger',
              label: 'danger'
            }
          ]
        },
        fontSize: {
          lable: '字号',
          type: 'input',
          inputType: 'number'
        },
        handleComponentId: {
          lable: '调用组件ID,使用英文逗号分隔',
          type: 'input'
        },

        /**
         * 使用方法
         * let name =  eval("(false || " + this.eleEventObj.functionContent + ")");
         * name()
         **/
        functionContent: {
          lable: '自定义回调( 可用可不用 )',
          type: 'code'
        },
        axiosAddres: {
          lable: '网络请求地址',
          type: 'code'
        }
      },
      events: {
        myCreated: `function created(_this) {
        // _this即this,本组件的vue实例
      }`,
        myMounted: `function mounted(_this) {
        // _this即this,本组件的vue实例
      }`,
        myDestroyed: `function destroyed(_this) {
        // _this即this,本组件的vue实例
      }`,
        myMouseover: `function myMouseover(_this) {
        // _this即this,本组件的vue实例
      }`
      },
      eventsOption: {
        myCreated: {
          lable: "创建：",
          type: "code",
        },
        myMounted: {
          lable: "显示：",
          type: "code",
        },
        myDestroyed: {
          lable: "销毁：",
          type: "code",
        },
        myMouseover: {
          lable: "鼠标移入：",
          type: "code",
        },
      },
      animations: [],
      groupStyle: {},
      isLock: false,
    };
  },
  created() {
    fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
    this.propObj.axiosAddres = fco.getOpenParams().hostname + "/api/openCall/common";
    console.warn("获取动态请求地址", this.propObj.axiosAddres);
    let params = fco.getUploadParams();
    this.bjcp.file.action = params.action;
    this.bjcp.file.headers = params.headers;
    this.loadTable();
    this.pasteListener();
    fco.open().log().vue("add-quoteproduct").step("报价").step("物料明细").step("增改物料").id(fus.getDetailId());
    if (fus.isLocal()) {
      window.fengerVue = this;
    }
  },
  mounted() { },
  destroyed() { },
  methods: {
    calcBjhje(row) {
      const xsjg = this.toNumber(row && row.xsjg);
      const sl = this.toNumber(row && row.sl);
      if (!Number.isFinite(xsjg) || !Number.isFinite(sl)) {
        return "";
      }
      // 避免 JS 浮点精度问题（如 6247.77 * 5 => 31238.850000000002）
      return (xsjg * sl).toFixed(2);
    },
    toNumber(val) {
      if (val === null || val === undefined || val === "") return NaN;
      const n = Number(val);
      return Number.isFinite(n) ? n : NaN;
    },
    normalizeAmount(value, precision = 2) {
      const numberValue = Number(value);
      if (!Number.isFinite(numberValue)) {
        return NaN;
      }
      return Number(numberValue.toFixed(precision));
    },
    formatAmount(value, precision = 2) {
      const numberValue = Number(value);
      if (!Number.isFinite(numberValue)) {
        return String(value);
      }
      return numberValue.toFixed(precision);
    },
    amountToCents(value) {
      const numberValue = Number(value);
      if (!Number.isFinite(numberValue)) {
        return NaN;
      }
      return Math.round(numberValue * 100);
    },
    sanitizePaymentAmountFields(data) {
      const paymentFields = ['yfkje', 'fhkje', 'kxyskje', 'xttykje', 'zzyskje', 'zbkje'];
      if (!data) {
        return;
      }
      paymentFields.forEach((field) => {
        const value = data[field];
        if (value === null || value === undefined) {
          return;
        }
        data[field] = String(value).replace(/\s+/g, '');
      });
    },
    centsToAmount(value) {
      const numberValue = Number(value);
      if (!Number.isFinite(numberValue)) {
        return NaN;
      }
      return numberValue / 100;
    },
    isLocale() {
      return true;
    },
    isLocalhost() {
      return fus.isLocal();
    },
    refresh() {
      this.loadTable();
    },
    resetAxios() {
      let console = this.console();
      if (this.isLocale()) {
        return {
          postLight(url, params) {
            console.log(url);
            return new Promise((ok, err) => {
              let java = fco.callJava().class(params.className).method(params.methodName).params();
              let arr = params.params;
              for (let item of arr) {
                java = java.other(item.argType, item.argValue);
              }
              let res = java.send();
              if (res.result) {
                ok(res);
              } else {
                err(res);
              }
            });
          },
        };
      } else {
        return axios;
      }
    },
    nextPage(current) {
      this.bjcp.current = current;
      this.cpSearch(() => { }, () => { });
    },
    changeSize(size) {
      if (size) {
        this.bjcp.size = size;
      }
      this.bjcp.current = 1;
      this.cpSearch(() => {
        this.loadloading = true;
      }, () => {
        this.loadloading = false;
      });
    },
    slInput(item, index) {
      let items = this.tableData;
      let str = item.sl + "";
      let text = this.bjcp.pasteText;
      let a = text.replace(/\s/g, "");
      let b = str.replace(/\s/g, "");
      this.console().log("slInput", "sl=" + item.sl, "index=" + index, a, b);
      if (a == b) {
        let arr = text.split("\r\n");
        let i = index;
        for (let v of arr) {
          if (v) {
            if (items[i]) {
              items[i].sl = v * 1;
              i++;
            }
          }
        }
        this.bjcp.pasteText = "";
      }
    },
    async loadTable() {
      let id = fus.getDetailId();
      let bjd = fco.open().select("zhuangtai").from("quote").id(id);
      if (bjd.zhuangtai == "审批中" || bjd.zhuangtai == "审批通过") {
        this.loadloading = true;
        this.loadtext = `报价单${bjd.zhuangtai}，不允许编辑`;
      }
      this.console().log("=====" + id);
      fco.open().select().from("Opportunity")
        .sql(`select ifnull(opp.sfbcht,'false') as sfbcht,opp.sjlx from quote left join Opportunity as opp on quote.ywjhmc=opp.id where quote.id='${id}'`);
      let sj = fco.getOne();
      this.sfbcht = sj.sfbcht == "true";
      this.sfkrht = sj.sjlx=="系统扩容项目合同" || sj.sjlx=="系统扩容服务合同";
      this.sjlx = sj.sjlx;
      this.xsjgReq = sj.sjlx.indexOf("销售") > -1 || sj.sjlx.indexOf("产品") > -1;
      let details = fco.open().select().from("quotedetail").where(`bjd='${id}'`).list();
      let xjdfjs = {};
      for (let item of details) {
        xjdfjs[item.id] = { xjdfj: item.xjdfj, xjdfjList: item.xjdfjList || [] };
      }
      this.console().log("loadTable.xjdfjs", xjdfjs);
      var pps = {};
      pps.className = 'QuotedetailUtil_new';
      pps.methodName = 'selectquote';
      pps.params = [
        {
          argType: "java.lang.String",
          argValue: id
        }
      ];
      let axios = this.resetAxios();
      axios
        .postLight(this.propObj.axiosAddres, pps)
        .then((res) => {
          this.console().log("QuotedetailUtil_new.selectquote", res);
          if (res.data.Success) {
            let no = this.orderNo;
            for (let item of res.data.data) {
              if (!item.xuhao) {
                item.xuhao = no;
                no += 10;
              } else {
                no = Math.max(no, Number(item.xuhao)) + 10;
              }
              item.removable = true;
              let file = xjdfjs[item.mxid];
              if (file) {
                for (let f in file) {
                  item[f] = file[f];
                }
              }
            }
            this.orderNo = no;
console.log(res.data.data);
            this.tableData = res.data.data;
            this.console().log(JSON.stringify(res.data.data));
            this.jgscoptions = res.data.jgscdata || [];
            if (this.jgscoptions.length > 0) {
              this.value = this.jgscoptions[0].value;
            } else {
              this.value = "";
            }
            // this.cpoptions = res.data.cpxldata || [];
            this.cpoptions = res.data.cpsjlxData || [];
            this.cpxoptions = res.data.cpxdata || [];

            
            this.pxxstions = res.data.pxxsData || [];
            this.sstions = res.data.ssData || [];
            this.kctxtions = res.data.kctxData || [];
            this.cpsblxtions = res.data.sblxData || [];
            this.cpxmlxtions = res.data.xmlxData || [];
            this.cpkxsxtions = res.data.kxsxData || [];

            this.cpxsldata = res.data.cpxsldata || [];
            let cpxgqdata = res.data.cpxgqdata || [];
            this.cpxgqdata = cpxgqdata;
            this.sfcplht = res.data.sfcplht;
            if (res.data.sfcplht == "是") {
              this.sfcplht1 = true;
            }
            this.zhte = res.data.zhte;
            if (res.data.data.length == 0) {
              /*this.tableData=[{...this.empty}];
              this.$set(this.tableData[0],'isEdit',false);*/
            }
            const data = this.tableData;
            if (data.length > 0) {
              for (let i = 0; i < data.length; i++) {
                if (Number(data[i].jgsctmdj) > 0 && data[i].sffbwl === "false") {
                  this.$set(this.tableData[i], 'isEdit', true);
                  if ((data[i].wlz == "10404" || data[i].wlz == "10406" || data[i].wlz == "10407") && data[i].wgplx != "ODM/OEM") {
                    console.log(data[i].hscgj);
                  } else {
                    this.tableData[i].hscgj = "";
                  }
                  // this.tableData[i].hscgj = "";
                } else {
                  if ((data[i].sblx === "外购" && data[i].yxxx != "优选") || data[i].sffbwl === "true") {
                    this.$set(this.tableData[i], 'isEdit', false);
                  } else {
                    this.$set(this.tableData[i], 'isEdit', true);
                    if ((data[i].wlz == "10404" || data[i].wlz == "10406" || data[i].wlz == "10407") && data[i].wgplx != "ODM/OEM") {
                      console.log(data[i].hscgj);
                    } else {
                      this.tableData[i].hscgj = "";
                    }
                    // this.tableData[i].hscgj = "";
                  }
                }
                if (data[i].sffbwl === "true") {//非标
                  this.$set(this.tableData[i], 'sffbwl', true);
                  this.$set(this.tableData[i], 'disabled', true);
                } else {
                  this.$set(this.tableData[i], 'sffbwl', false);
                }
                if (data[i].cpid != "") {
                  this.$set(this.tableData[i], 'disabled', true);
                }
              }
            }
            let empty = { ...this.empty };
            if (this.cpxoptions.length > 0) { 
              
              this.cpx = this.cpxoptions[0].value;
              empty.mxcpx = this.cpxoptions[0].label;
              empty.mxcpxid = this.cpxoptions[0].value;
              if (cpxgqdata.length > 0) {
                for (let j = 0; j < cpxgqdata.length; j++) {
                  if (cpxgqdata[j].id === this.cpx) {
                    empty.cpxgq = cpxgqdata[j].cpxgq;
                  }
                }
              }
              const data2 = this.cpxsldata;
              if (data2.length > 0) {
                for (let m = 0; m < data2.length; m++) {
                  if (data2[m].id === this.cpx) {
                    this.cpxslvalue = data2[m].cpxsl + "%"
                  }
                }
              }

            }
            empty.removable = false;
            // for (var obj of this.cpxoptions) {
            //   obj.label = obj.label + "-" + this.cpxslvalue;
            // }
            
            for (var obj2 of this.tableData) {
              const filteredObjects = this.cpxoptions.filter(obj => obj.value === obj2.mxcpxid);
              if(filteredObjects.length > 0){
                obj2.mxcpx = filteredObjects[0].label;
              }
            }
            this.tableData.push(empty);
            
          } else {
            console.error(res.data.msg);
            this.$message.error(res.data.msg);
          }
        }).catch((err) => {
          console.error(err);
          this.$message.error(err);
        });
    },

    //添加行
    addRows() {
      if (this.cpx == "") {
        this.$message('请选择产品线');
        return;
      }
      const circle = this.tableData[0]; //取出数组中第一个对象
      if (circle) {
        const newObj = { xjdfj: "", xjdfjList: [] };
        for (let key in circle) { //把第一个对象的属性都赋值给新对象newObj  然后每个属性的值都设置为空；
          let cpx = this.cpxoptions.find((item) => item.value === this.cpx)
          if (key == "mxcpx") {
            newObj[key] = cpx.label;
          } else if (key == "mxcpxid") {
            newObj[key] = cpx.value;
          } else if (key == "mxgq") {
            const data1 = this.cpxgqdata;
            if (data1.length > 0) {
              for (let j = 0; j < data1.length; j++) {
                if (data1[j].id === cpx.value) {
                  newObj[key] = data1[j].cpxgq
                }
              }
            }
          } else if (key != 'isEdit' && key != 'disabled') {
            newObj[key] = '';
          }
        }
        newObj.xuhao = this.empty.xuhao;
        if (!newObj.wlbm) {
          newObj.wlbm = "";
        }
        this.tableData.splice(this.tableData.length - 0, 0, newObj);
      } else {
        this.tableData.push({ ...this.empty });
      }
    },
    //删除行
    deleteRow(index, rows, row) {
      this.deletemxids += row.mxid + ';';
      // if(this.tableData.length==1){
      //      this.tableData=[{"cpname":"","cpid":"","xsjg":"","sl":"","mxid":"","hscgj":"","cgzq":"","mxcpx":"","mxcpxid":""}];
      // }else{
      rows.splice(index, 1);
      if (rows.length == 1) {
        this.removable = false;
      }
      // }
    },
    //产品弹窗
    cpTableVisible(row, index) {
      // this.console().log(JSON.stringify(row.sffbwl))
      try {
        this.$refs.autocomplete.activated = false
      } catch (e) {
        e;
      }
      this.cppart_wlh = "";
      if (!row.sffbwl) {
        if (this.cpx == "" && row.cpid == "") {
          this.$message('请选择产品线');
        } else if (this.value == "") {
          this.$message('请选择价格手册');
        } else {
          this.cpPart = true;
          this.rowData = row; //临时存储当前行数据
          this.cppart_wlms = row.cpname;
          // this.cpSearch();
        }
      } else {
        this.cpPart = true;
        this.rowData = row; //临时存储当前行数据
        this.cppart_wlms = row.cpname;
        // this.cpSearch();
      }
      this.rowIndex = index;
    },
    sffbwlChange(row) {
      if (row.sffbwl) {
        row.isEdit = false
        row.disabled = true
        this.rowData = row;
        this.rowData.wlsl = "13";
        this.rowData.wldw = "PCS";
        this.rowData.wlbm = "9000000005";
      } else {
        this.rowData = row;
        this.rowData.wlsl = "";
        this.rowData.wldw = "";
        this.rowData.wlbm = "";
      }
    },
    isEmpty(value) {
      if (fus.notEmpty(value)) {
        return false;
      } else {
        return true;
      }
    },
    fblxChange(row,index){
      
      if(!this.isEmpty(row.fblx)){
        row.sffbwl = true;
      }
      // if(this.isEmpty(row.fblx)){
      //   row.sffbwl = false;
      // }
      if(row.fblx == "工程非标物料"){
        row.wlbm = "9000000005";
      }
      if(row.fblx == "仪表非标物料"){
        row.wlbm = "9000000006";
      }
      if (this.cpx == "") {
        this.$message('请选择产品线');
        this.tableData[index].cpname = "";
      } else {
        let last = this.tableData.length - 1;
        if (index == last) {
          this.tableData[last].removable = true;
          this.tableData[last].xuhao = this.getMaxXh() + 10;
          this.addRows();
        }
      }
    },
    //产品搜索
    async cpSearch(before, after) {
      if (typeof (before) === "function") {
        before();
      }
      let current = this.bjcp.current;
      let size = this.bjcp.size;
      // let kxsx = this.cp_kxsx;
      let other = ` and ifnull(sctm.listprice,0)<>0`;
      // if (kxsx) {
      //   other += ` and cp.kxsx like '%${kxsx}%'`;
      // }
      let limit = ` limit ${(current - 1) * size},${size}`;
      var pps = {};
      pps.className = 'QuotedetailUtil_new';
      pps.methodName = 'selectcp';
      // pps.params = [
      //   {
      //     argType: "java.lang.String",
      //     argValue: this.cpxlvalue
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: this.sfyxvalue
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: this.cppart_wlms
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: this.cppart_wlh
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: this.value
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: this.keyword
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: this.ccpart_wlxh
      //   }, {
      //     argType: "java.lang.String",
      //     argValue: other + limit
      //   }
      // ];
      pps.params = [
        {
          argType: "java.lang.String",
          argValue: this.cpxlvalue
        }, {
          argType: "java.lang.String",
          argValue: this.cppart_wlh
        }, {
          argType: "java.lang.String",
          argValue: this.cppart_wlms
        }, {
          argType: "java.lang.String",
          argValue: this.ccpart_wlxh
        }, {
          argType: "java.lang.String",
          argValue: this.value
        }, {
          argType: "java.lang.String",
          argValue: this.keyword
        },
        {
          argType: "java.lang.String",
          argValue: this.cppart_wlgg
        }, {
          argType: "java.lang.String",
          argValue: this.pxxsvalue
        }, {
          argType: "java.lang.String",
          argValue: this.cppart_kcsc + ""
        },
        {
          argType: "java.lang.String",
          argValue: this.ssvalue
        }, {
          argType: "java.lang.String",
          argValue: this.kctxvalue
        }, {
          argType: "java.lang.String",
          argValue: this.kcbmvalue
        }, {
          argType: "java.lang.String",
          argValue: this.cpsblxvalue
        },
        {
          argType: "java.lang.String",
          argValue: this.xxsmvalue
        },
        {
          argType: "java.lang.String",
          argValue: this.cpxmlxvalue
        },
        {
          argType: "java.lang.String",
          argValue: this.cpkxsxvalue
        },
        {
          argType: "java.lang.String",
          argValue: other + limit
        },
        {
          argType: "java.lang.String",
          argValue: this.sjlx
        }
      ];
      let axios = this.resetAxios();
      let fmt = { "true": "可销售性", "false": "不可销售性" };
      axios
        .postLight(this.propObj.axiosAddres, pps)
        .then((res) => {
          if (res.data.Success) {
            let data = res.data.data;
            this.console().log("选择物料SQL：\n" + res.data.sql);
            for (let item of data) {
              item.cp_sfkxs_cn = fmt[item.cp_sfkxs];
            }
            this.cppartData = data;

            if (typeof (after) === "function") {
              after(data);
            }
          } else {
            this.$message.error(res.data.msg);
          }
        }).catch((err) => {
          console.error(err);
          this.$message.error(err);
        });
      if (!after) {
        pps.params[pps.params.length - 1].argValue = other;
        let cs = fco.callJava().class("QuotedetailUtil_new").method("selectCpCount").params();
        for (let param of pps.params) {
          cs = cs.string(param.argValue);
        }
        let res = cs.send();
        this.bjcp.total = res.data;
        pps.params[pps.params.length - 1].argValue = other + limit;
      }
    },
    dialogClose() {
    },
    //产品清空按钮
    async cpClear() {
      // this.cpxlvalue = "";
      // this.cppart_wlms = "";
      // this.sfyxvalue = "";
      // this.cppart_wlh = "";
      // this.ccpart_wlxh = "";
      // this.bjcp.pasteText = "";
      // 新版本的清空
      this.cppart_wlh = "";
      this.cppart_wlms = "";
      this.ccpart_wlxh = "";
      this.cppart_wlgg = "";
      this.pxxsvalue = "";
      this.cppart_kcsc = "";
      this.ssvalue = "";
      this.kctxvalue = "";
      this.kcbmvalue = "";
      this.cpsblxvalue = "";
      this.xxsmvalue = "";
      this.cpxmlxvalue = "";
      this.cpkxsxvalue = "";
    },
    //产品选择行事件
    async cprowSelect(row) {
      //修改行数据
      this.rowData.cpname = row.cp_wlms;
      this.rowData.wlbm = row.cp_wlh;
      this.rowData.cpid = row.cp_id;
      this.rowData.sl = '0';
      this.rowData.xsjg = '0';
      this.rowData.jgsctmdj = row.cp_jmbjg;
      this.rowData.cgzq = row.cp_cgzq;
      this.rowData.currency = row.cp_currency;
      this.rowData.jgscid = row.cp_jgscid;
      this.rowData.jgsctmid = row.cp_sctmid;
      this.rowData.cglx = row.cp_cglx;
      this.rowData.sblx = row.cp_sblx;
      this.rowData.yxxx = row.cp_yxxx;
      this.rowData.sscb = row.cp_sscb;
      this.rowData.sscb2 = row.cp_sscb2;
      
      this.rowData.wlz = row.cp_MATKL;
      this.rowData.wgplx = row.cp_wgplx;
      this.rowData.nhj = row.cp_nhj;
      this.rowData.btj = row.cp_btj;
      if(row.cp_wlh =='1200551017' || row.cp_wlh =='1200551018')
      {
          this.rowData.sffbwl = true;

      }else{
          this.rowData.wlxh = row.cp_xh;
        this.rowData.wldx = row.cp_dx;
        this.rowData.wldw = row.cp_dw;
      }
      
      if (row.cp_jmbjg != "" && row.cp_jmbjg != "0") {
        this.rowData.dj = row.cp_jmbjg;
        this.rowData.hscgj = row.cp_jmbjg;
        this.rowData.zkbl = '100.00';
        this.$set(this.rowData, 'isEdit', true);
        this.rowData.hscgj = "";
      } else {
        if (row.cp_sblx === "外购" && row.cp_yxxx != "优选") {//非优选外购可录入
          this.rowData.hscgj = "";
          this.rowData.zkbl = "0.00";
          this.$set(this.rowData, 'isEdit', false);
        } else {
          const cpx = this.rowData.mxcpxid;
          const data1 = this.cpxsldata;
          if (data1.length > 0) {
            for (let j = 0; j < data1.length; j++) {
              if (data1[j].id === cpx) {
                let cpxsl = parseInt(data1[j].cpxsl) + 100;
                this.rowData.hscgj = (row.cp_sscb * (cpxsl / 100)).toFixed(2)
                this.$set(this.rowData, 'isEdit', true);
              }
            }
          }
          this.rowData.dj = (this.rowData.hscgj * 1.1).toFixed(2);
          this.rowData.zkbl = (this.rowData.xsjg / this.rowData.dj).toFixed(2);
          this.rowData.hscgj = "";
        }
      }
      this.$set(this.rowData, 'disabled', true);
      // this.console().log("------"+JSON.stringify(this.rowData))

      this.rowData.old_dj = this.rowData.dj;
      this.changeSfjk(this.rowData);
    },
    querySearch(keyword, list) {
      this.console().warn("querySearch", keyword);
      if (this.cpx == "") {
        this.$message('请选择产品线');
        list([]);
        return false;
      } else if (this.value == "") {
        this.$message('请选择价格手册');
        list([]);
        return false;
      }

      //先以物料描述查，再以物料号查
      this.cpSearch2(
        () => {
          this.keyword = keyword;
          this.bjcp.size = 10;
        },
        (cps) => {
          //this.console().log("querySearch.cpSearch.wlms=="+JSON.stringify(cps));
          for (let item of cps) {
            item.value = item.cp_wlms;
          }
          this.keyword = "";
          this.bjcp.size = 200;
          list(cps);
        }
      );
    },
    handleSelect(item, index) {
      this.cppart_wlms = "";
      this.cppart_wlh = "";
      this.rowData = this.tableData[index];
      this.cprowSelect(item);
      let last = this.tableData.length - 1;
      if (index == last) {
        this.tableData[last].removable = true;
        this.tableData[last].xuhao = this.getMaxXh() + 10;
        this.addRows();
      }
    },
    cpnameInput(index) {
      if (this.cpx == "") {
        this.$message('请选择产品线');
        this.tableData[index].cpname = "";
      } else {
        let last = this.tableData.length - 1;
        if (index == last) {
          this.tableData[last].removable = true;
          this.tableData[last].xuhao = this.getMaxXh() + 10;
          this.addRows();
        }
      }
    },
    getMaxXh() {
      let length = this.tableData.length;
      let max = this.tableData[0];
      if (length > 1) {
        max = this.tableData[this.tableData.length - 2];
      }
      let xh = Number(max.xuhao);
      if (xh == this.empty.xuhao) {
        xh = 0;
      }
      return xh;
    },
    cancelSelectCp() {
      this.cpPart = false;
    },
    confirmSelectCp() {
      let xuhao = this.getMaxXh();
      this.console().log("confirmSelectCp.xuhao.max", xuhao);
      let enableRow = () => {
        if (this.rowData.wlbm != "") {
          this.rowData.removable = true;
          if (this.rowData.xuhao == this.empty.xuhao) {
            xuhao += 10;
            this.rowData.xuhao = xuhao;
          }
        }
      };
      let items = this.dataonLineListSelections;
      let length = items.length;
      if (length == 0) {
        this.$message.warning("请至少选择一条产品");
      } else {
        let i = 0;
        let list = this.tableData;
        let index = this.rowIndex;
        //设置当前行的
        this.cprowSelect(items[i++]);
        enableRow();
        //设置当前行以下的
        for (let j = index + 1; j < list.length; j++) {
          let data = list[j];
          if (!data.sffbwl) {
            this.rowData = data;
            this.cprowSelect(items[i++]);
            enableRow();
            if (i >= length) {
              break;
            }
          }
        }
        //新增行的
        for (; i < length; i++) {
          this.addRows();
          this.rowData = this.tableData[this.tableData.length - 1];
          this.cprowSelect(items[i]);
          enableRow();
        }
        if (i <= length) {
          this.addRows();
        }
        this.cpClear();
        this.cancelSelectCp();
      }
    },
    pasteListener() {
      let that = this;
      window.addEventListener("paste", (e) => {
        let data = e.clipboardData || window.clipboardData;
        let txt = data.getData("text/plain");
        that.bjcp.pasteText = txt;
        this.console().log("pasteListener", txt);
      }, false);
    },
    pasteWl() {
      let txt = this.bjcp.pasteText;
      let arr = txt.split("\r\n");
      let arr1 = [];
      for (let a of arr) {
        if (a != '') {
          arr1.push(a);
        }
      }
      let keyword = this.cppart_wlh;
      let arr2 = keyword.split(" ");
      this.console().log("pasteWl", keyword.split(" "));
      let isWlbm = arr1.join() == arr2.join();
      if (isWlbm) {
        this.cppart_wlh = arr2.join();
        this.cpSearch();
      }
      this.console().log("pasteWl", isWlbm, arr1, arr2);
    },
    selectionLineChangeHandle(val) {
      this.dataonLineListSelections = val
    },
    //取消
    async qx() {
      fus.closeDialog(this.elePropObj.dialogTitle);
    },
    //计算折扣比例
    //实际报价/单价
    async xsjghandlerChange(e, row) {
      //   if(!row.sffbwl){
      this.rowData = row;
      let dj = this.rowData.dj;
      if (dj > 0) {
        let zkbl = e / dj * 100
        this.rowData.zkbl = zkbl.toFixed(2);
      }
      //   }
    },
    async hscgjhandlerChange(e, row) {
      if (!row.sffbwl) {
        
        if(row.wlbm == '9000000005' || row.wlbm == '9000000006' || row.wlbm == '1200551018' || row.wlbm == '1200551017'){
            this.rowData = row;
            this.rowData.dj = (e * 1.0).toFixed(2);
            if (this.rowData.dj > 0) {
              let zkbl = this.rowData.xsjg / this.rowData.dj * 100
              this.rowData.zkbl = zkbl.toFixed(2);
            }

        }else{
            this.rowData = row;
            this.rowData.dj = (e * 1.1).toFixed(2);
            if (this.rowData.dj > 0) {
              let zkbl = this.rowData.xsjg / this.rowData.dj * 100
              this.rowData.zkbl = zkbl.toFixed(2);
            }

        }
        
      } else {
        this.rowData = row;
        this.rowData.dj = (e * 1).toFixed(2);
        if (this.rowData.dj > 0) {
          let zkbl = this.rowData.xsjg / this.rowData.dj * 100
          this.rowData.zkbl = zkbl.toFixed(2);
        }
      }
      this.rowData.old_dj = this.rowData.dj;
    },
    //计算含税采购价
    //物料.实时成本*产品线.税率
    async cpxhandlerChange(e, row) {
      if (row != "") {
        this.rowData = row;
        const data1 = this.cpxgqdata;
        if (data1.length > 0) {
          for (let j = 0; j < data1.length; j++) {
            if (data1[j].id === e) {
              this.rowData.mxgq = data1[j].cpxgq
              // this.rowData.mxcpx=cpx.label
              this.rowData.mxcpxid = e
            }
          }
        }
        if (!row.sffbwl) {
          if (Number(this.rowData.jgsctmdj) == 0 && (this.rowData.sblx != "外购" || this.rowData.yxxx === "优选")) {
            const data1 = this.cpxsldata;
            if (data1.length > 0) {
              for (let j = 0; j < data1.length; j++) {
                if (data1[j].id === e) {
                  let cpxsl = parseInt(data1[j].cpxsl) + 100;
                  this.rowData.hscgj = (row.sscb * (cpxsl / 100)).toFixed(2)
                  this.$set(this.rowData, 'isEdit', true);
                }
              }
            }
            this.rowData.dj = (this.rowData.hscgj * 1.1).toFixed(2);
            this.rowData.zkbl = (this.rowData.xsjg / this.rowData.dj * 100).toFixed(2);
            this.rowData.hscgj = "";
          }
        }
      }
      this.rowData.old_dj = this.rowData.dj;
      if (e != "") {
        if (this.tableData.length == 1) {
          let cpx = this.cpxoptions.find((item) => item.value === this.cpx)
          if (this.tableData[0].mxcpxid == "") {
            this.tableData[0].mxcpx = cpx.label
            this.tableData[0].mxcpxid = e
            const data1 = this.cpxgqdata;
            if (data1.length > 0) {
              for (let j = 0; j < data1.length; j++) {
                if (data1[j].id === e) {
                  this.tableData[0].mxgq = data1[j].cpxgq
                }
              }
            }
          }
        }
      }
      const data2 = this.cpxsldata;
      if (data2.length > 0) {
        for (let m = 0; m < data2.length; m++) {
          if (data2[m].id === e) {
            this.cpxslvalue = data2[m].cpxsl + "%"
          }
        }
      }

    },
    validateRequired(i) {
      let data = this.tableData[i];
      let row = `第${i + 1}行：`;

      this.sanitizePaymentAmountFields(data);

      
      if (data.wlbm == '9000000005' || data.wlbm == '1200551018' || data.wlbm == '1200551017') {
        if (data.xjdfjList.length == 0) {
          return row + "物料9000000005、9000000006、1200551017、1200551018需要上传附件";
        }
      }
      if ((data.wlz == "10404" || data.wlz == "10406" || data.wlz == "10407") && data.wgplx != "ODM/OEM") {
        if (data.hscgj === "") {
          return (row + '添加物料组为"10404","10406","10407"且外购品类型不等于"ODM/OEM"的物料时，含税采购价不可为空，请填写');
        }
        if (data.xjdfjList.length == 0) {
          return row + '添加物料组为"10404","10406","10407"且外购品类型不等于"ODM/OEM"的物料需要上传附件';
        }
      }


      if (this.sfbcht) {
        if (!/^-?\d+$/.test(data.sl)) {
          return row + "数量必须为整数";
        }
      } else 
      {
        if (this.sfkrht) {
          
          if (!/^-?\d+$/.test(data.sl)) {
            return row + "数量必须为整数";
          }
        }else {
            if(!/^\d+.?\d*$/.test(data.sl)) {
                return row + "当前报价不是补充合同/扩容合同，物料数量必须为正整数";
          }
        }
      }
      if (data.sl == 0) {
        return row + "数量不可为0";
      }
      if (this.xsjgReq) {
        if (data.xsjg === "" || Number(data.xsjg) == 0) {
          return row + '当前报价为产品类合同，实际报价不可为空，请填写';
        }
      }
      if (!data.sffbwl) {
        if (data.mxcpx === "") {
          return (row + '添加标准物料时，产品线不可为空，请填写');
        }
        if (this.sfcplht === "是" && (data.xsjg === "" || Number(data.xsjg) == 0)) {
          return (row + '当前报价为产品类合同，添加标准物料时，实际报价不可为空，请填写');
        }
        if (data.sl === "") {
          return (row + '添加标准物料时，数量不可为空，请填写');
        }
        if (data.cgzq === "") {
          return (row + '添加标准物料时，采购周期不可为空，请填写');
        }
        if (Number(data.jgsctmdj) == 0 && data.sblx === "外购" && data.yxxx != "优选" && data.hscgj === "") {
          return (row + '添加标准物料时，含税采购价不可为空，请填写');
        }
      } else {
        if (data.cpname === "") {
          return (row + '添加非标物料时，物料描述不可为空，请填写');
        }
        if (data.wlbm === "") {
          return (row + '添加非标物料时，物料编码不可为空，请填写');
        }
        if (data.wldx === "" || data.wldx === undefined || data.wldx === null) {
          return (row + '添加非标物料时，规格不可为空，请填写');
        }
        if (data.sl === "") {
          return (row + '添加非标物料时，数量不可为空，请填写');
        }
        if (data.wlsl === "") {
          return (row + '添加非标物料时，税率不可为空，请填写');
        }
        if (data.wldw === "") {
          return (row + '添加非标物料时，单位不可为空，请填写');
        }
        if (data.cgzq === "") {
          return (row + '添加非标物料时，采购周期不可为空，请填写');
        }
        if (data.hscgj === "") {
          return (row + '添加非标物料时，含税采购价不可为空，请填写');
        }
        if( data.wlbm != '1200551018' && data.wlbm != '1200551017'){
            // 2026-02-06增加项目现金流款项必填校验
            if (data.yfkje === "") {
              return (row + '添加非标物料时，预付款金额不可为空，请填写');
            }
            if(data.fhkje === ""){
              return (row + '添加非标物料时，发货款金额不可为空，请填写');
            }
            if(data.kxyskje === ""){
              return (row + '添加非标物料时，开箱验收款金额不可为空，请填写');
            }
            if(data.xttykje === ""){
              return (row + '添加非标物料时，系统投运款金额不可为空，请填写');
            }
            if(data.zzyskje === ""){
              return (row + '添加非标物料时，最终验收款金额不可为空，请填写');
            }
            if(data.zbkje === ""){
              return (row + '添加非标物料时，质保款金额不可为空，请填写');
            }
            
            const totalCents = this.amountToCents(data.yfkje)
                    + this.amountToCents(data.fhkje)
                    + this.amountToCents(data.kxyskje)
                    + this.amountToCents(data.xttykje)
                    + this.amountToCents(data.zzyskje)
                    + this.amountToCents(data.zbkje);
            const expectedTotalCents = Math.round(Number(data.hscgj) * Number(data.sl) * 100);
            // 修正：数量为负时，付款方式总计也应为负数
            const total = this.centsToAmount(totalCents) * (Number(data.sl) >= 0 ? 1 : -1);
            const expectedTotal = this.centsToAmount(expectedTotalCents);
            if (total !== expectedTotal) {
              return this.buildPaymentCheckHtml(row, data, total, expectedTotal);
            }

        }
        
      }
      if(!this.isEmpty(data.wlsl)){
      data.wlsl = data.wlsl.replace('%', '');
    }
      // if(data.wlsl.indexOf('%') !== -1){
      // data.wlsl = data.wlsl.replace('%', '');}
      return "";
    },
    escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    buildPaymentCheckHtml(row, data, total, expectedTotal) {
      const rowText = this.escapeHtml(row);
      const yfkje = this.escapeHtml(this.formatAmount(data.yfkje));
      const fhkje = this.escapeHtml(this.formatAmount(data.fhkje));
      const kxyskje = this.escapeHtml(this.formatAmount(data.kxyskje));
      const xttykje = this.escapeHtml(this.formatAmount(data.xttykje));
      const zzyskje = this.escapeHtml(this.formatAmount(data.zzyskje));
      const zbkje = this.escapeHtml(this.formatAmount(data.zbkje));
      const hscgj = this.escapeHtml(this.formatAmount(data.hscgj));
      const sl = this.escapeHtml(this.formatAmount(data.sl));
      const totalText = this.escapeHtml(this.formatAmount(total));
      const expectedText = this.escapeHtml(this.formatAmount(expectedTotal));

      return '<div style="line-height:1.8;">'
        + '<div><span style="color:#d93025;font-weight:700;">' + rowText + '添加非标物料时，付款方式金额总和必须等于含税采购总价。</span></div>'
        + '<div><span style="color:#1f6feb;font-weight:700;">付款方式计算过程：</span>'
        + '<span style="color:#444;">预付款金额</span><span style="color:#0b57d0;font-weight:700;">(' + yfkje + ')</span>'
        + ' <span style="color:#999;">+</span> <span style="color:#444;">发货款金额</span><span style="color:#0b57d0;font-weight:700;">(' + fhkje + ')</span>'
        + ' <span style="color:#999;">+</span> <span style="color:#444;">开箱验收款金额</span><span style="color:#0b57d0;font-weight:700;">(' + kxyskje + ')</span>'
        + ' <span style="color:#999;">+</span> <span style="color:#444;">系统投运款金额</span><span style="color:#0b57d0;font-weight:700;">(' + xttykje + ')</span>'
        + ' <span style="color:#999;">+</span> <span style="color:#444;">最终验收款金额</span><span style="color:#0b57d0;font-weight:700;">(' + zzyskje + ')</span>'
        + ' <span style="color:#999;">+</span> <span style="color:#444;">质保款金额</span><span style="color:#0b57d0;font-weight:700;">(' + zbkje + ')</span>'
        + ' <span style="color:#999;">=</span> <span style="color:#0f9d58;font-weight:700;">' + totalText + '</span></div>'
        + '<div><span style="color:#7b1fa2;font-weight:700;">含税采购总价计算过程：</span>'
        + '<span style="color:#444;">含税采购价</span><span style="color:#ef6c00;font-weight:700;">(' + hscgj + ')</span>'
        + ' <span style="color:#999;">*</span> <span style="color:#444;">数量</span><span style="color:#ef6c00;font-weight:700;">(' + sl + ')</span>'
        + ' <span style="color:#999;">=</span> <span style="color:#0f9d58;font-weight:700;">' + expectedText + '</span></div>'
        + '<div><span style="color:#d93025;font-weight:700;">对比结果：</span>'
        + ' <span style="color:#1f6feb;">付款方式总计(' + totalText + ')</span>'
        + ' <span style="color:#d93025;font-weight:700;">≠</span> '
        + '<span style="color:#7b1fa2;">含税采购总价(' + expectedText + ')</span>'
        + '，请重新填写</div>'
        + '</div>';
    },
    showValidationMessage(message) {
      this.$message({
        message,
        type: 'warning',
        duration: 8000,
        showClose: true,
        dangerouslyUseHTMLString: true,
      });
    },
    //保存
    async save() {
      let data = this.tableData;
      let data2 = [...data];
      let length = data.length - 1;
      this.console().warn(JSON.stringify(data[length]));
      for (let i = 0; i < length; i++) {
        let err = this.validateRequired(i);
        if (err.length > 0) {
          this.showValidationMessage(err);
          return err;
        }
      }

      let err = this.validateRequired(length);
      if (err.length > 0) {
        if (length > 0) {
          data2.pop();
        } else {
          this.showValidationMessage(err);
          return err;
        }
      }
      for (let item of data2) {
        if (item.xjdfj == "" || item.xjdfj == "null" || item.xjdfj == null) {
          delete item.xjdfj;
        }
        if (item.xjdfjList.length == 0) {
          delete item.xjdfjList;
        }
      }
      const paramdata = JSON.stringify(data2);
      this.console().log(data2.length + "==" + paramdata);
      var pps = {};
      pps.className = 'QuotedetailUtil_new';
      pps.methodName = 'addquoteitem';
      // let detailId = localStorage.getItem("detailRecordId");
      let detailId = fus.getDetailId()
      
      if (detailId.startsWith("01")) {
          // console.log("detailId 以 '01' 开头");
      } else {
          this.$message("数据获取错误，请联系管理员处理。");
          return err;
      }


      pps.params = [
        {
          argType: "java.lang.String",
          argValue: paramdata
        }, {
          argType: "java.lang.String",
          argValue: this.deletemxids
        }, {
          argType: "java.lang.String",
          argValue: detailId
        }
      ];
      const loading = this.$loading({
        lock: true, // 是否禁止背景滚动，默认为false
        text: 'Loading', // 加载文本提示，默认为'Loading'
        spinner: 'el-icon-loading', // 加载图标类型，默认为'el-icon-loading'
        background: 'rgba(0, 0, 0, 0.7)' // 遮罩层背景颜色，默认为'rgba(0, 0, 0, 0.7)'
      })
      let axios = this.resetAxios();
      fco.beginTest();
      axios
        .postLight(this.propObj.axiosAddres, pps)
        .then((res) => {
          if (res.data.Success) {
            fco.open().update("quote").set().one({ id: detailId, sfjsbj: "否" }).execute();
            this.$message({
              type: "success",
              message: res.data.msg,
              onClose: () => {
                // window.location.reload();
                // fus.refreshList();
                // loading.close();
                // window.$CCDK.CCDetail.refreshRelatedList("aee202446895617LdC3m");

                loading.close();
                fus.closeDialog("添加报价产品");
                fus.refreshList();
                // window.$CCDK.CCDetail.refreshRelatedList("aee202446895617LdC3m");
              }
            });
            loading.close();
            fus.closeDialog("添加报价产品");
            fus.refreshList();
          } else {
            this.$message({
              type: "warning",
              message: res.data.msg,
            });
            loading.close();
          }
        }).catch((err) => {
          console.error(err);
          this.$message.error(err);
        });
    },

    isEditHscgj(row) {
      if (((row.wlz == "10404" || row.wlz == "10406" || row.wlz == "10407") && row.wgplx != "ODM/OEM") || row.sffbwl == true) {
        return false;
      } else {
        return true;
      }
    },

    isUpdateXjd(row) {
      if (((row.wlz == "10404" || row.wlz == "10406" || row.wlz == "10407") && row.wgplx != "ODM/OEM") || row.wlbm == '1200551017'  || row.wlbm == '1200551018' || row.wlbm == '9000000006'  || row.wlbm == '9000000005') {
        return true;
      } else {
        return false;
      }
    },

    async cpSearch2(before, after) {
      if (typeof (before) === "function") {
        before();
      }
      let current = this.bjcp.current;
      let size = this.bjcp.size;
      let other = ` and ifnull(sctm.listprice,0)<>0`;
      let limit = ` limit ${(current - 1) * size},${size}`;
      var pps = {};
      pps.className = 'QuotedetailUtil_new';
      pps.methodName = 'selectcp2';
      pps.params = [
        {
          argType: "java.lang.String",
          argValue: this.cpxlvalue
        }, {
          argType: "java.lang.String",
          argValue: this.cppart_wlh
        }, {
          argType: "java.lang.String",
          argValue: this.cppart_wlms
        }, {
          argType: "java.lang.String",
          argValue: this.ccpart_wlxh
        }, {
          argType: "java.lang.String",
          argValue: this.value
        }, {
          argType: "java.lang.String",
          argValue: this.keyword
        },
        {
          argType: "java.lang.String",
          argValue: this.cppart_wlgg
        }, {
          argType: "java.lang.String",
          argValue: this.pxxsvalue
        }, {
          argType: "java.lang.String",
          argValue: this.cppart_kcsc + ""
        },
        {
          argType: "java.lang.String",
          argValue: this.ssvalue
        }, {
          argType: "java.lang.String",
          argValue: this.kctxvalue
        }, {
          argType: "java.lang.String",
          argValue: this.kcbmvalue
        }, {
          argType: "java.lang.String",
          argValue: this.cpsblxvalue
        },
        {
          argType: "java.lang.String",
          argValue: this.xxsmvalue
        },
        {
          argType: "java.lang.String",
          argValue: this.cpxmlxvalue
        },
        {
          argType: "java.lang.String",
          argValue: this.cpkxsxvalue
        },
        {
          argType: "java.lang.String",
          argValue: other + limit
        },
        {
          argType: "java.lang.String",
          argValue: this.sjlx
        }
      ];
      let axios = this.resetAxios();
      let fmt = { "true": "可销售性", "false": "不可销售性" };
      axios
        .postLight(this.propObj.axiosAddres, pps)
        .then((res) => {
          if (res.data.Success) {
            let data = res.data.data;
            this.console().log("选择物料SQL：\n" + res.data.sql);
            for (let item of data) {
              item.cp_sfkxs_cn = fmt[item.cp_sfkxs];
            }
            this.cppartData = data;

            if (typeof (after) === "function") {
              after(data);
            }
          } else {
            this.$message.error(res.data.msg);
          }
        }).catch((err) => {
          console.error(err);
          this.$message.error(err);
        });
      if (!after) {
        pps.params[pps.params.length - 1].argValue = other;
        let cs = fco.callJava().class("QuotedetailUtil_new").method("selectCpCount").params();
        for (let param of pps.params) {
          cs = cs.string(param.argValue);
        }
        let res = cs.send();
        this.bjcp.total = res.data;
        pps.params[pps.params.length - 1].argValue = other + limit;
      }
    },
    changeOrder() {
      let list = this.tableData;
      list.sort((a, b) => {
        if (Number(a.xuhao) > Number(b.xuhao)) {
          return 1;
        } else if (Number(a.xuhao) < Number(b.xuhao)) {
          return -1;
        }
        return 0;
      });
    },
    xhInput(row) {
      if (row.xuhao < 1) {
        row.xuhao = 1;
      }
    },
    changeSfjk(item) {
      this.console().log("changeSfjk", item.sfjk, "item.sscb2*1.13*1.2=", `${item.sscb2}*1.13*1.2`);
      if (item.sscb2) {
        if (item.sfjk == "是") {
          item.dj = item.sscb2 * 1.13 * 1.2;
          item.dj = (item.dj).toFixed(2);
        } else if (item.sfjk == "否") {
          item.dj = item.old_dj;
        }
      }
    },
    beforeUpload(file) {
      this.bjcp.file.data.fileName = file.name;
    },
    uploadSuccess(resp, file) {
      this.console().log("uploadSuccess", resp, file);
      let i = this.bjcp.file.index;
      this.tableData[i].xjdfj = resp.data.fileid;
      this.tableData[i].xjdfjList = [{ filename: file.name }];
    },
    removeFile(data) {
      data.xjdfj = "";
      data.xjdfjList = [];
    },
    downloadFile(id) {
      fco.downloadFile(id);
    },
    test(a) {
      this.console().warn(a);
    },
    console() {
      if (fus.isLocal()) {
        return console;
      }
      return {
        log() { },
        warn() { },
        error() { },
      };
    }
  },
};
</script>
<style >
.el-table--border .el-table__row .el-table__cell .cell {
  padding: 2px !important;
}

.cpwl {
  width: auto !important;
}
</style>
<style scoped>
.accountTeam {
  height: 100%;
  width: 100%;
  padding: 1em 0em !important;
}

.quote-searchBox {
  padding-bottom: 1em;
  white-space: nowrap;
}
</style>
<style>
.el-input__inner[type="number"] {
  padding-right: 0px;
}
</style>