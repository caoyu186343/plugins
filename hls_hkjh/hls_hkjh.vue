<template>
    <div class="outer-wrap">
  
      <div class="menubar">
        <div>
          <el-button size="medium" type="primary" icon="el-icon-lock" @click="handleLock('锁定')" :disabled="isLocked">锁定回款计划</el-button>
          <el-button size="medium" type="primary" icon="el-icon-aim" @click="handleLock('基准')" :disabled="isJZVersion">设为基准版回款计划</el-button>
          <el-button size="medium" type="primary" icon="el-icon-circle-check" @click="handleSubmitLymx()" :disabled="!isJZVersion">提交履约明细</el-button>
        </div>
        <div>
          <el-breadcrumb separator="|">
            <el-breadcrumb-item>当前版本： {{hkjhbb}}</el-breadcrumb-item>
            <el-breadcrumb-item>
              <span>
                状态：
                <span v-if="isLocked" style="color: red;">已锁定</span>
                <span v-else>未锁定</span>
              </span>
            </el-breadcrumb-item>
          </el-breadcrumb>
  
        </div>
      </div>
  
      <!-- 基本信息 -->
      <el-card class="relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}">
        <div slot="header" class="clearfix">
          <span>基本信息</span>
        </div>
        <el-table header-align="left" :size="tableSize" :stripe="tableStripe" :border="tableBorder" :data="orderTableData" v-loading="orderLoading">
          <el-table-column label="订单编号" prop="ddbh" width="150"></el-table-column>
          <el-table-column label="合同号" prop="htbh"></el-table-column>
          <el-table-column label="合同名称" prop="htmc"></el-table-column>
          <el-table-column label="甲方" prop="jfmc"></el-table-column>
          <el-table-column label="合同额" prop="htje"></el-table-column>
          <el-table-column label="预计核减合同额" prop="yjhjhte">
            <template v-slot="scope">
              <div v-if="hkjhType != '其他'">
                <!-- 地面&车载&备件类， 预计核减合同额是只读 -->
                <div v-if="parseFloat(scope.row.yjhjhte) != parseFloat(originOrderYjhjje)" style="color: red">{{ scope.row.yjhjhte }}</div>
                <div v-else>{{ scope.row.yjhjhte }}</div>
              </div>
              <div v-else>
                <div v-if="scope.row.isEdit">
                  <el-input type="number" min="0" v-model="scope.row.yjhjhte" :input="handleOrderYjhjjeChange(scope.row)" />
                </div>
                <div v-else>
                  <div v-if="parseFloat(scope.row.yjhjhte) != parseFloat(originOrderYjhjje)" style="color: red">{{ scope.row.yjhjhte }}</div>
                  <div v-else>{{ scope.row.yjhjhte }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="核减后合同额" prop="hjhhte">
            <template v-slot="scope">
              <div v-if="parseFloat(scope.row.yjhjhte) != parseFloat(originOrderYjhjje)" style="color: red">{{ scope.row.hjhhte }}</div>
              <div v-else>{{ scope.row.hjhhte }}</div>
            </template>
          </el-table-column>
          <el-table-column label="已开票" prop="ykpje"></el-table-column>
          <el-table-column label="已回款" prop="yhkje"></el-table-column>
          <el-table-column label="未开票" prop="wkpje"></el-table-column>
          <el-table-column label="未回款" prop="whkje">
            <template v-slot="scope">
              <div v-if="parseFloat(scope.row.yjhjhte) != parseFloat(originOrderYjhjje)" style="color: red">{{ scope.row.whkje }}</div>
              <div v-else>{{ scope.row.whkje }}</div>
            </template>
          </el-table-column>
          <el-table-column v-if="hkjhType == '其他'" label="操作" width="200">
            <template v-slot="scope">
              <div>
                  <el-button 
                    size="mini"
                    type="primary"
                    icon="el-icon-edit-outline"
                    @click="handleEditOrder(scope.$index, scope.row)" :disabled="scope.row.isEdit || isLocked">编辑</el-button>
                  <el-button 
                  size="mini"
                  type="success"
                  icon="el-icon-circle-check"
                  @click="handleExitEditOrder(scope.$index, scope.row)" :disabled="!scope.row.isEdit || isLocked">保存</el-button>
              </div>
          </template>
          </el-table-column>
        </el-table>
      </el-card>
  
      <!-- 项目状态 -->
      <el-card class="relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}">
        <div slot="header" class="clearfix">
          <span>项目状态</span>
        </div>
        <el-table :data="xmztTableData" header-align="left" :stripe="tableStripe" :border="tableBorder" :size="tableSize">
          <el-table-column label="项目编号" prop="xmbh"></el-table-column>
          <el-table-column label="项目名称" prop="xmmc"></el-table-column>
          <el-table-column label="项目经理工号" prop="xmjlgh"></el-table-column>
          <el-table-column label="项目经理" prop="xmjl"></el-table-column>
          <el-table-column label="里程碑" prop="lcb"></el-table-column>
          <el-table-column label="里程碑描述" prop="lcbms"></el-table-column>
          <el-table-column label="回款相关" prop=""></el-table-column>
          <el-table-column label="回款百分比" prop="hkbfb"></el-table-column>
          <el-table-column label="实际完成时间" prop="sjwcsj"></el-table-column>
          <el-table-column label="计划完成时间" prop="jhwcsj"></el-table-column>
        </el-table>
      </el-card>
  
      <!-- 回款条件 -->
      <el-card class="relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}">
        <div slot="header" class="clearfix">
          <span>回款条件</span>
        </div>
        <el-table :data="hktjTableData" header-align="left" :stripe="tableStripe" :border="tableBorder" :size="tableSize">
          <el-table-column label="款项名称" prop="hktjname" width="150"></el-table-column>
          <el-table-column label="回款条件描述" prop="hktjms"></el-table-column>
        </el-table>
      </el-card>
  
      <!-- 回款计划: 车载&地面&交通 -->
      <el-card v-show="hkjhType !== '其他'" class="relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}" v-loading="hkmxLoading">
        <div slot="header" class="clearfix">
          <span>回款计划</span>
        </div>
        <el-table
          ref="hkjhTable"
          row-key="seq"
          :data="hkjhTableData"
          :size="tableSize"
          header-align="left"
          :stripe="tableStripe"
          :border="true"
          header-cell-class-name="header-cell"
          style="width: 100%">
          <el-table-column type="expand">
            <template v-slot="props">
              <el-table :data="props.row.hkmx" style="width: calc(100% - 50px); margin-left: 50px;" header-align="left" :stripe="tableStripe" 
                :border="true" header-cell-class-name="header-cell" :size="tableSize" row-key="hklb">
                <el-table-column v-if="isJZVersion" type="expand">
                  <template v-slot="scope">
                    <div style="width: calc(100% - 80px); margin-left: 50px;">
                      <div style="text-align: center; margin-bottom: 5px;">
                        <el-button 
                        size="mini"
                        type="primary"
                        icon="el-icon-circle-plus-outline"
                        @click="addLyRow(props.row.mxid, scope.row)"
                        >新增履约明细</el-button>
                      </div>
                      <el-table :data="scope.row.lyxx" header-align="left" :stripe="tableStripe" 
                        :border="true" header-cell-class-name="header-cell" :size="tableSize" row-key="index">
                        <el-table-column label="序号" type="index"></el-table-column>
                        <el-table-column label="认款编号" prop="rkbh">
                          <template v-slot="prop">
                            <a v-if="!prop.row.isEdit" class="nameLink" target="_blank" href="#">{{ prop.row.rkbh }}</a>  
                            <div v-else  @click="showRkTableDialog(prop.row)">
                              <el-input size="small" v-model="prop.row.rkbh" :readonly="true">
                                <el-button slot="append" class="el-icon-search"  size="small" @click="showRkTableDialog(prop.row)"></el-button>
                              </el-input>
                            </div>
                          </template>
                        </el-table-column>
                        <el-table-column label="认款时间" prop="rksj"></el-table-column>
                        <el-table-column label="可分配履约金额" prop="wlyje"></el-table-column>
                        <el-table-column label="履约分配时间" prop="lyfpsj">
                          <!-- <template v-slot="prop">
                            <div v-if="!prop.row.isEdit">
                                {{ prop.row.lyfpsj }}
                            </div>
                            <div v-else>
                              <el-date-picker
                                v-model="prop.row.lyfpsj"
                                type="datetime"
                                value-format="yyyy-MM-dd HH:mm:ss"
                                :clearable="false"
                                placeholder="选择日期">
                              </el-date-picker>
                            </div>
                          </template> -->
                        </el-table-column>
                        <el-table-column label="履约分配金额" prop="lyfpje">
                          <template v-slot="prop">
                            <div v-if="!prop.row.isEdit">
                                {{ prop.row.lyfpje }}
                            </div>
                            <div v-else>
                              <el-input type="number" size="small" min="0" v-model="prop.row.lyfpje" @input="handleLyJeChange(prop.row, scope.row)" />
                            </div>
                          </template>
                        </el-table-column>
                        <el-table-column label="操作" width="300">
                          <template v-slot="prop">
                            <div>
                              <el-button 
                                size="mini"
                                type="primary"
                                icon="el-icon-edit-outline"
                                :disabled="prop.row.isEdit || (prop.row.lyzt == '已提交' || prop.row.lyzt == '已推送')"
                                @click="editLyRow(prop.row)"
                                >编辑</el-button>
                                <el-button 
                                size="mini"
                                type="success"
                                icon="el-icon-circle-check"
                                :disabled="!prop.row.isEdit"
                                @click="saveLyRow(prop.row, scope.row)"
                                >暂存</el-button>
                              <el-button 
                                size="mini"
                                type="danger"
                                icon="el-icon-delete"
                                :disabled="prop.row.lyzt == '已提交' || prop.row.lyzt == '已推送'"
                                @click="delLyRow(prop, scope.row)"
                                >删除</el-button>
                            </div>
                          </template>
                        </el-table-column>
                      </el-table>
                    </div>
                  </template>
                </el-table-column>
                <!-- <el-table-column label="序号" type="index" width="60" /> -->
                <el-table-column label="付款里程碑" prop="hklb" width="150"></el-table-column>
                <el-table-column label="回款占比" prop="hkzb" width="150" :formatter="formatPrecentField"></el-table-column>
                <el-table-column label="应付金额" prop="hkje" width="200"></el-table-column>
                <el-table-column label="回款条件" prop="hktj" width="300">
                  <template v-slot="props">
                    <div v-if="!props.row.isEdit">
                        {{ props.row.hktj }} <br><span v-if="props.row.hktj.indexOf('其他') > -1">其他备注：{{props.row.hktjbz}}</span>
                    </div>
                    <div v-else>
                          <el-select v-model="props.row.hktj" multiple clearable placeholder="请选择">
                            <el-option label="预付款保函" value="预付款保函" />
                            <el-option label="履约保函" value="履约保函" />
                            <el-option label="付款申请书" value="付款申请书" />
                            <el-option label="财务收据" value="财务收据" />
                            <el-option label="其他" value="其他" />
                          </el-select>
                          <el-input v-if="props.row.hktj.indexOf('其他') > -1" v-model="props.row.hktjbz" placeholder="请输入内容"></el-input>
                    </div>
                </template>
                </el-table-column>
                <el-table-column label="回款方式" prop="hkfs" width="200">
                  <template v-slot="props">
                      <div v-if="!props.row.isEdit">
                          {{ props.row.hkfs }}
                      </div>
                      <div v-else>
                        <el-select v-model="props.row.hkfs" clearable placeholder="请选择">
                          <el-option label="电汇" value="电汇" />
                          <el-option label="银承" value="银承" />
                          <el-option label="商承" value="商承" />
                          <el-option label="云信" value="云信" />
                          <el-option label="其他" value="其他" />
                        </el-select>
                      </div>
                  </template>
                </el-table-column>
                <el-table-column label="回款时间" prop="hksj" width="160">
                  <template v-slot="props">
                      <div v-if="!props.row.isEdit">
                          {{ props.row.hksj }}
                      </div>
                      <div v-else>
                        <el-date-picker
                          v-model="props.row.hksj"
                          type="date"
                          value-format="yyyy-MM-dd"
                          :clearable="false"
                          placeholder="选择日期"
                          style="width: 140px;">
                        </el-date-picker>
                      </div>
                  </template>
                </el-table-column>
                <el-table-column label="记事本" prop="jsb">
                  <template v-slot="props">
                      <div v-if="!props.row.isEdit">
                          {{ props.row.jsb }}
                      </div>
                      <div v-else>
                        <el-input v-model="props.row.jsb" />
                      </div>
                  </template>
                </el-table-column>
                <el-table-column label="已履约金额" prop="yrkje" width="200"></el-table-column>
                <el-table-column label="待履约金额" prop="dhkje" width="200">
                  <template v-slot="scope">
                    <span v-if="parseFloat(scope.row.dhkje) < 0" style="color: red; font-weight: bold;">{{ scope.row.dhkje }}</span>
                    <span v-else>{{ scope.row.dhkje }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-table-column>
          <el-table-column label="序号" type="index" width="50" />
          <el-table-column label="物资名称" prop="wzmc" />
          <el-table-column label="规格型号" prop="ggxh" />
          <el-table-column
            label="签约数量"
            width="100">
            <template v-slot="scope">
              <div v-if="!scope.row.isSpliting">
                {{ scope.row.qysl }}
              </div>
              <div v-else>
                <el-input type="number" size="small" min="0" v-model="scope.row.qysl" @input="handleQyslChange(scope.row)" />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="预计核减数量" prop="yjhj">
            <template v-slot="scope">
              <div v-if="!scope.row.isEdit">
                {{ scope.row.yjhj }}
              </div>
              <div v-else>
                <el-input type="number" size="small" v-model="scope.row.yjhj" @input="handleYjhjChange(scope.row)" />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="结算数量" prop="jssl" />
          <el-table-column label="签约单价" prop="qydj" />
          <el-table-column label="预计核减金额" prop="yjhjje" />
          <el-table-column label="核减后金额" prop="hjhje" />
          <el-table-column label="操作" width="380">
            <template slot-scope="scope">
              <div>
                <el-button 
                  size="mini"
                  type="primary"
                  icon="el-icon-edit-outline"
                  @click="handleEdit(scope.$index, scope.row)" :disabled="scope.row.isEdit || isLocked">编辑</el-button>
                <el-button 
                size="mini"
                type="success"
                icon="el-icon-circle-check"
                @click="handleExitEdit(scope.$index, scope.row)" :disabled="!scope.row.isEdit || isLocked">保存</el-button>
                <el-button 
                  size="mini"
                  type="primary"
                  icon="el-icon-document-copy"
                  @click="handleSplit(scope.$index, scope.row)" :disabled="scope.row.isSpliting || isLocked">拆分</el-button>
                <!-- <el-button 
                  size="mini"
                  type="success"
                  icon="el-icon-document-checked"
                  @click="handleCompleteSplit(scope.$index, scope.row)" :disabled="!scope.row.isSpliting || isLocked">完成拆分</el-button> -->
                <el-button 
                  size="mini"
                  type="warning"
                  icon="el-icon-suitcase-1"
                  @click="handleMerge(scope.$index, scope.row)" :disabled="isLocked">合并</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
      <!-- 回款计划: 其他 -->
      <el-card v-show="hkjhType === '其他'" class="relatedbox" shadow="hover" :body-style="{padding: cardBodyPadding}" v-loading="hkmxLoading">
        <div slot="header" class="clearfix" style="position: relative;">
          <span>回款计划</span>
          <div style="position: absolute; right: 10px; top: -10px;">
            当前编辑模式:
            <el-select v-model="otherOpprateType">
              <el-option label="编辑回款比例" value="hkbl"></el-option>
              <el-option label="编辑回款金额" value="hkje"></el-option>
            </el-select>
          </div>
        </div>
        <el-table
          ref="hkjhTable2"
          row-key="seq"
          :data="hkjhTableData2"
          :size="tableSize"
          header-align="left"
          :stripe="tableStripe" 
          :border="true" 
          header-cell-class-name="header-cell" 
          style="width: 100%">
          <el-table-column v-if="isJZVersion" type="expand">
            <template v-slot="scope">
              <div style="width: 92vw; margin-left: 50px;" >
                <div style="text-align: center; margin-bottom: 5px;">
                  <el-button 
                  size="mini"
                  type="primary"
                  icon="el-icon-circle-plus-outline"
                  @click="addLyRow(scope.row.mxid, scope.row)"
                  >新增履约明细</el-button>
                </div>
                <el-table :data="scope.row.lyxx" header-align="left" :stripe="tableStripe" 
                        :border="true" header-cell-class-name="header-cell" :size="tableSize" row-key="index">
                  <el-table-column label="序号" type="index"></el-table-column>
                  <el-table-column label="认款编号" prop="rkbh">
                    <template v-slot="prop">
                      <a v-if="!prop.row.isEdit" class="nameLink" target="_blank" href="#">{{ prop.row.rkbh }}</a>  
                      <div v-else  @click="showRkTableDialog(prop.row)">
                        <el-input size="small" v-model="prop.row.rkbh" :readonly="true">
                          <el-button slot="append" class="el-icon-search"  size="small" @click="showRkTableDialog(prop.row)"></el-button>
                        </el-input>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="认款时间" prop="rksj"></el-table-column>
                  <el-table-column label="可分配履约金额" prop="wlyje"></el-table-column>
                  <el-table-column label="履约创建时间" prop="lyfpsj">
                    <!-- <template v-slot="prop">
                      <div v-if="!prop.row.isEdit">
                          {{ prop.row.lyfpsj }}
                      </div>
                      <div v-else>
                        <el-date-picker
                          v-model="prop.row.lyfpsj"
                          type="datetime"
                          value-format="yyyy-MM-dd HH:mm:ss"
                          :clearable="false"
                          placeholder="选择日期">
                        </el-date-picker>
                      </div>
                    </template> -->
                  </el-table-column>
                  <el-table-column label="履约分配金额" prop="lyfpje">
                    <template v-slot="prop">
                      <div v-if="!prop.row.isEdit">
                          {{ prop.row.lyfpje }}
                      </div>
                      <div v-else>
                        <el-input type="number" size="small" min="0" v-model="prop.row.lyfpje" @input="handleLyJeChange(prop.row, scope.row)" />
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="300">
                    <template v-slot="prop">
                      <div>
                        <el-button 
                          size="mini"
                          type="primary"
                          icon="el-icon-edit-outline"
                          :disabled="prop.row.isEdit || (prop.row.lyzt == '已提交' || prop.row.lyzt == '已推送')"
                          @click="editLyRow(prop.row)"
                          >编辑</el-button>
                          <el-button 
                          size="mini"
                          type="success"
                          icon="el-icon-circle-check"
                          :disabled="!prop.row.isEdit"
                          @click="saveLyRow(prop.row, scope.row)"
                          >暂存</el-button>
                        <el-button 
                          size="mini"
                          type="danger"
                          icon="el-icon-delete"
                          :disabled="prop.row.lyzt == '已提交' || prop.row.lyzt == '已推送'"
                          @click="delLyRow(prop, scope.row)"
                          >删除</el-button>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
          </el-table-column>
          <!-- <el-table-column label="序号" type="index" width="50" /> -->
          <el-table-column label="合同额" width="100">
            <template>
              <div>{{ this.orderTableData[0].htje }}</div>
            </template>          
          </el-table-column>
          <el-table-column label="核减后合同额" width="120">
            <template>
              <div>{{ this.orderHjhje }}</div>
            </template>
          </el-table-column> 
          <el-table-column label="里程碑" prop="lcb" />
          <el-table-column label="款项" prop="kx" />
          <el-table-column label="回款比例" width="130">
            <template v-slot="scope">
              <div v-if="scope.row.isSpliting && otherOpprateType === 'hkbl'">
                <!-- <el-input type="number" min="0.0001" max="1" step="0.0001" v-model="scope.row.hkbl"  @change="handleHkblChange(scope.row)" /> -->
                
                <!-- 用原生组件实现百分比和参与计算数据分离 -->
                <div class="el-input el-input-group el-input-group--append">
                  <input type="number" autocomplete="off" min="1" max="100" step="1" class="el-input__inner" @change="handleHkblChange($event, scope.row)">
                  <div class="el-input-group__append">%</div>
                </div>
              </div>
              <div v-else>
                {{ formatPrecentField(scope.row, null, scope.row.hkbl) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="回款金额" prop="hkje" width="120">
            <template v-slot="scope">
              <div v-if="scope.row.isSpliting && otherOpprateType === 'hkje'">
                <el-input type="number" min="0" v-model="scope.row.hkje" @change="handleHkjeChange(scope.row)" />
              </div>
              <div v-else>
                {{ scope.row.hkje }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="回款条件" prop="hktj" width="200">
            <template v-slot="props">
                <div v-if="!props.row.isEdit">
                    {{ props.row.hktj }} <br><span v-if="props.row.hktj.indexOf('其他') > -1">其他备注：{{props.row.hktjbz}}</span>
                </div>
                <div v-else>
                      <el-select v-model="props.row.hktj" multiple clearable placeholder="请选择">
                        <el-option label="预付款保函" value="预付款保函" />
                        <el-option label="履约保函" value="履约保函" />
                        <el-option label="付款申请书" value="付款申请书" />
                        <el-option label="财务收据" value="财务收据" />
                        <el-option label="其他" value="其他" />
                      </el-select>
                      <el-input v-if="props.row.hktj.indexOf('其他') > -1" v-model="props.row.hktjbz" placeholder="请输入内容"></el-input>
                </div>
            </template>
          </el-table-column>
          <el-table-column label="回款方式" prop="hkfs" width="120">
            <template v-slot="props">
              <div v-if="!props.row.isEdit">
                  {{ props.row.hkfs }}
              </div>
              <div v-else>
                <el-select v-model="props.row.hkfs" clearable placeholder="请选择">
                  <el-option label="电汇" value="电汇" />
                  <el-option label="银承" value="银承" />
                  <el-option label="商承" value="商承" />
                  <el-option label="云信" value="云信" />
                  <el-option label="其他" value="其他" />
                </el-select>
              </div>
          </template>
          </el-table-column>
          <el-table-column label="回款时间" prop="hksj" width="150">
            <template v-slot="props">
              <div v-if="!props.row.isEdit">
                  {{ props.row.hksj }}
              </div>
              <div v-else>
                <el-date-picker
                  style="width: 130px;"
                  v-model="props.row.hksj"
                  type="date"
                  value-format="yyyy-MM-dd"
                  :clearable="false"
                  placeholder="选择日期">
                </el-date-picker>
              </div>
          </template>
          </el-table-column>
          <el-table-column label="记事本" prop="jsb" width="200">
            <template v-slot="props">
              <div v-if="!props.row.isEdit">
                  {{ props.row.jsb }}
              </div>
              <div v-else>
                <el-input type="textarea" v-model="props.row.jsb" rows="2"  />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="已履约金额" prop="yrkje" width="100"></el-table-column>
          <el-table-column label="待履约金额" prop="dhkje" width="100">
            <template v-slot="scope">
              <span v-if="parseFloat(scope.row.dhkje) < 0" style="color: red; font-weight: bold;">{{ scope.row.dhkje }}</span>
              <span v-else>{{ scope.row.dhkje }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="380">
            <template slot-scope="scope">
              <div>
                <el-button 
                  size="mini"
                  type="primary"
                  icon="el-icon-edit-outline"
                  @click="handleEdit(scope.$index, scope.row)" :disabled="scope.row.isEdit || isLocked">编辑</el-button>
                <el-button 
                size="mini"
                type="success"
                icon="el-icon-circle-check"
                @click="handleExitEdit(scope.$index, scope.row)" :disabled="!scope.row.isEdit || isLocked">保存</el-button>
                <el-button 
                  size="mini"
                  type="primary"
                  icon="el-icon-document-copy"
                  @click="handleSplit2(scope.$index, scope.row)" :disabled="scope.row.isSpliting || isLocked">拆分</el-button>
                <!-- <el-button 
                  size="mini"
                  type="success"
                  icon="el-icon-document-checked"
                  @click="handleCompleteSplit2(scope.$index, scope.row)" :disabled="!scope.row.isSpliting || isLocked">完成拆分</el-button> -->
                <el-button 
                  size="mini"
                  type="warning"
                  icon="el-icon-suitcase-1"
                  @click="handleMerge2(scope.$index, scope.row)" :disabled="isLocked">合并</el-button>
                  </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
  
      <!-- 选择认款流水号弹窗 -->
      <el-dialog
        title="选择认款记录"
        :visible.sync="rkDialogVisible"
        :modal="true"
        :top="'30vh'"
        append-to-body
        width="80%">
        <div>
          <el-table :data="rkTableData" header-align="left" :stripe="tableStripe" 
                    :border="true" header-cell-class-name="header-cell" >
            <el-table-column label="认款编号" prop="rkbh">
              <template v-slot="scope">
                <a class="nameLink" href="javascript:void(0);" @click="handleSelectRkRow(scope.row)">{{ scope.row.rkbh }}</a>
              </template>
            </el-table-column>
            <el-table-column label="付款单位名称" prop="fkdwmc"></el-table-column>
            <el-table-column label="客户名称" prop="khmc"></el-table-column>
            <el-table-column label="认款金额" prop="rkje"></el-table-column>
            <el-table-column label="未履约金额" prop="wlyje"></el-table-column>
            <el-table-column label="已履约金额" prop="ylyje"></el-table-column>
            <el-table-column label="审核日期" prop="shrq"></el-table-column>
          </el-table>
        </div>
        <!-- <span slot="footer" class="dialog-footer">
          <el-button @click="rkDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="rkDialogVisible = false">确 定</el-button>
        </span> -->
      </el-dialog>
    </div>
  </template>
  <style lang="sass" scoped>
    .outer-wrap 
      width: 98%
      margin: 0 auto
      .menubar
        position: sticky
        left: 0
        top: 0
        background-color: #fff
        z-index: 10
        border-color: #fff
        padding: 10px 10px
        border-radius: 4px
        box-shadow: 3px 2px 5px rgba(0, 0, 0, 0.1)
        display: flex
        justify-content: space-between
        align-items: center
        background-color: #FAFAF9
        span
          font-weight: bold
      .relatedbox:nth-child(2),.relatedbox:nth-child(3),.relatedbox:nth-child(4),.relatedbox:nth-child(5),.relatedbox:nth-child(6)
        margin-top: 10px
      .el-button--primary
        border-color: #006dcc
        background: #006dcc
      .el-button--primary.is-disabled
        color: #FFF
        background-color: #a0cfff
        border-color: #a0cfff
      .header-cell 
          background-color: #F1F3F4 !important
      ::v-deep .el-card__header 
        background-color: #FAFAF9
        font-weight: bold
      ::v-deep .el-table .el-table__cell
        padding: 8px 0 !important
  </style>
  <!-- 处理平台样式冲突 -->
  <style lang="scss" scoped>
  .outer-wrap {
    display: block !important;
  }
  .nameLink {
    color: #006dcc;
    text-decoration: none;
    cursor: pointer;
  }
  </style>
  <script>
  import axios from "../../utils/http";
  import {ccservice as cs} from "../../utils/ccservice"
  export default {
    name: "hls-hkjh",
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
        // 选择认款弹窗
        rkDialogVisible: false,
        lvTableData:[
          {rkbh: '122'},
          {rkbh: '123', sfsc: '是'}
        ],
        fullscreenLoading: false,
        componentInfo: {
          component: "hls-hkjh",
          // 按钮
          compName: "回款计划",
          icon: "#icon-anniu",
          sort: 1,
          compDesc: "和利时回款计划编辑组件",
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
        // CC原生属性
        isLock: false,
        // 是否锁定
        isLocked: false,
        // 是否是基准版
        isJZVersion: false,
        cardBodyPadding: '10px',
        tableSize: 'mini',  // medium / small / mini
        tableBorder: false,
        tableStripe: false,
        // 回款计划类别： 其他/车载地面
        hkjhType: '其他',
        // 原始订单预计核减金额
        originOrderYjhjje: 0, 
        // 其他类回款计划编辑模式：编辑百分比影响回款金额、编辑回款金额影响百分比
        otherOpprateType: 'hkbl',
        // 当前订单ID
        orderId: '',
        // 回款计划版本
        hkjhbb: '',
        // 当前回款计划ID
        recordId: '',
        // 被合并掉(需要删除)的行项
        mergedHkmxRows: [],
        // 弹出选择认款记录表格的数据
        rkTableData: [],
        // 当前正在选择认款的履约明细行项
        selectingRkLyRow: {},
        // 订单表格加载状态
        orderLoading: false,
        // 回款明细表格加载状态
        hkmxLoading: false,
        orderTableData: [
         /* {
            "ddbh":"6000047585", // 销售订单号
            "htbh":"HE-22090002", // 合同编号
            "htmc":"贵南铁路贵州段",  // 合同名称
            "jfmc":"沪昆铁路客运专线贵州有限公司", // 甲方名称
            "htje":"517800",  // 合同金额
            "yjhjhte":"0",  // 预计核减合同额
            "hjhhte":"517800",  // 核减后合同额
            "ykpje":"-",    // 已开票金额
            "yhkje":"-",  // 已回款金额
            "wkpje":"-",  // 未开票金额
            "whkje":"-",  // 未回款金额
            "yfk": "-",   // 预付款比例
            "sbk": "-",   // 设备款比例
            "ysk": "-",   // 验收款比例
            "zbk": "-",   // 质保款比例
            "zt": "-"     // 状态：锁定、未锁定
          }*/
        ],
        hkjhTableData: [
         /* {
            "seq" : 1,
            "wzmc":"LEU电子单元",
            "ggxh":"LEU主控软件 V1.0",
            "qysl":34,
            "yjhj":0,
            "jssl":34,
            "qydj":13.5,
            "qyzj":1400,
            "yjhjje":0,
            "hjhje":1400,
            "hkmx": [
              {
                "hklb": "预付款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"履约保函",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              },
              {
                "hklb": "设备款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"其他",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"备注内容",
                "hktjbz":"测试备注"
              },
              {
                "hklb": "验收款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"回款条件",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              },
              {
                "hklb": "质保款",
                "hkje": 150,
                "hkzb": "0.25",
                "hktj":"回款条件",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              }
            ]
          },
          {
            "seq" : 2,
            "wzmc":"车站列控中心（TCC）",     // 物料名称
            "ggxh":"LKD2-H型列控中心系统 V1.0", // 规格型号
            "qysl":34,    // 签约数量
            "yjhj":0,     // 预计核减
            "jssl":34,    // 结算数量
            "qydj":13.5,  // 签约单价
            "qyzj":1400,  // 签约总价
            "yjhjje":0,   // 预计核减金额
            "hjhje":1400, // 核减后金额
            "hkmx": [
              {
                "hklb": "预付款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"回款条件",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              },
              {
                "hklb": "设备款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"回款条件",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              },
              {
                "hklb": "验收款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"回款条件",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              },
              {
                "hklb": "质保款",
                "hkzb": "0.25",
                "hkje": 150,
                "hktj":"回款条件",
                "hkfs":"银行转账",
                "hksj":"2023-07-05",
                "jsb":"",
                "hktjbz":""
              }
            ]
          }*/
        ],
        hktjTableData: [
          // {"hktjname": "交货款", "hktjms":"卖方按合同约定交付全部合同设备后，买方在收到卖方提交的下列全部单据并经审核无误后 28 日内，向卖方支付合同价格的 60%。"},
          // {"hktjname": "验收款", "hktjms":"买方在收到卖方提交的买卖双方签署的合同设备验收证书或已生效的验收款支付函正本一份并经审核无误后 28 日内，向卖方支付合同价格的 35%。"},
          // {"hktjname": "结清款", "hktjms":"买方在收到卖方提交的买方签署的质量保证期届满证书或已生效的结清款支付函正本一份并经审核无误后 28 日内，向卖方支付合同价格的 5%。"},
        ],
        xmztTableData: [
         // {"xmbh":"HE-22090002/01", "xmmc":"贵南铁路贵州段", "xmjlgh":"101792", "xmjl":"马柳", "lcb":"ZPS01", "lcbms":"项目启动", "hkbfb":"0", "sjwcsj":"2022/9/22", "jhwcsj":"2022/9/22"},
         // {"xmbh":"HE-22090002/01", "xmmc":"贵南铁路贵州段", "xmjlgh":"101792", "xmjl":"马柳", "lcb":"ZPS02", "lcbms":"项目出厂", "hkbfb":"0", "sjwcsj":"2022/9/22", "jhwcsj":"2022/9/22"},
         // {"xmbh":"HE-22090002/01", "xmmc":"贵南铁路贵州段", "xmjlgh":"101792", "xmjl":"马柳", "lcb":"ZPS03", "lcbms":"开箱验收", "hkbfb":"60", "sjwcsj":"2022/9/22", "jhwcsj":"2022/9/22"},
         // {"xmbh":"HE-22090002/01", "xmmc":"贵南铁路贵州段", "xmjlgh":"101792", "xmjl":"马柳", "lcb":"ZPS05", "lcbms":"最终验收", "hkbfb":"35", "sjwcsj":"2022/9/22", "jhwcsj":"2022/9/22"},
         // {"xmbh":"HE-22090002/01", "xmmc":"贵南铁路贵州段", "xmjlgh":"101792", "xmjl":"马柳", "lcb":"ZPS06", "lcbms":"项目关闭", "hkbfb":"0", "sjwcsj":"2022/9/22", "jhwcsj":"2022/9/22"},
         // {"xmbh":"HE-22090002/01", "xmmc":"贵南铁路贵州段", "xmjlgh":"101792", "xmjl":"马柳", "lcb":"ZPS07", "lcbms":"质保结束", "hkbfb":"5", "sjwcsj":"2022/9/22", "jhwcsj":"2025/12/30"}
        ],
        hkjhTableData2: [
         /* {
            "seq": 1,
            "lcb": "项目启动",
            "kx": "预付款",
            "hkbl": "0.01",
            "hkje": "5178.00",
            "hktj": "预付款保函",
            "hktjbz": "",
            "hkfs": "银行转账",
            "hksj": "2023-07-05",
            "jsb": "xx"
          },
          {
            "seq": 2,
            "lcb": "开箱验收",
            "kx": "设备款",
            "hkbl": "0.64",
            "hkje": "331392.00",
            "hktj": "预付款保函",
            "hktjbz": "",
            "hkfs": "银行转账",
            "hksj": "2023-07-05",
            "jsb": "xx"
          },
          {
            "seq": 3,
            "lcb": "最终验收",
            "kx": "验收款",
            "hkbl": "0.35",
            "hkje": "181230.00",
            "hktj": "预付款保函",
            "hktjbz": "",
            "hkfs": "银行转账",
            "hksj": "2023-07-05",
            "jsb": "xx"
          },
          {
            "seq": 4,
            "hkzrr": "张三",
            "lcb": "质保结束",
            "kx": "质保款",
            "hkbl": "0.05",
            "hkje": "25890.00",
            "hktj": "预付款保函",
            "hktjbz": "",
            "hkfs": "银行转账",
            "hksj": "2023-07-05",
            "jsb": "xx"
          }*/
        ]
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
      orderHjhje: function() {
        return this.orderTableData[0].hjhhte;
      }
    },
    methods: {
      // 初始化加载数据
      initData(){
        this.recordId = this.getQueryString("id");  // 线上用详情页真实ID 
        // this.recordId = 'b15202362DAD297QvmOI';  // 其他类测试数据
        // this.recordId = 'b152023B3DA01F8dxKuO';  // 车载&地面类测试数据
        
        if(!this.recordId) {
          this.$message({
              message: '获取回款计划ID失败，请从正确的入口打开页面',
              type: 'error'
            });
            return;
        }
        let load = async() => {
          if(cs.noLogin()){
            await cs.login(this.elePropObj.username,this.elePropObj.password);
          }
          let result = cs.openCall("Hkjh", "jzsj", [this.recordId]);
          console.log(result);
          let zt = result.data.zt;
          console.log('zt: ' + zt);
          if(!zt || 'false' == zt) {
            this.$message({
              message: '请求数据失败，原因：' + result.data.message,
              type: 'error'
            });
            return;
          }
          // 回款计划版本
          let data = result.data.data;
          this.hkjhbb = data.hkjhbb;
          this.isLocked = data.sdzt === '已锁定';
          this.isJZVersion = data.jzbzt === '是';
          this.hkjhType = data.jllx;
          this.orderId = data.ddid;
          this.originOrderYjhjje = data.yjhjje;
          console.log('hkjhType: ' + this.hkjhType);
  
          // 填充订单基本信息数据
          let orderInfo = {
            ddid: data.ddid,
            ddbh: data.xsddh,
            htbh: data.htbh,
            htmc: data.htmc,
            jfmc: data.khmc,
            htje: data.hte,
            yjhjhte: data.yjhjje,
            hjhhte: data.hjhhte,
            ykpje: data.ykp,
            yhkje: data.yhk,
            wkpje: data.wkp,
            whkje: data.whk,
            yfk: data.yfk, 
            sbk: data.sbk,
            ysk: data.ysk, 
            zbk: data.zbk, 
            zt: data.zt,
          };
          this.orderTableData = [orderInfo];
  
          // 填充项目状态表格数据
          this.xmztTableData = data.xmzt;
  
          // 填充回款条件表格数据
          this.hktjTableData = data.hktj;
  
          // 填充回款计划表格数据
          if(this.hkjhType === '车载地面') {
            this.hkjhTableData = data.hkjhmx;
          } else {
            this.hkjhTableData2 = data.hkjhmx;
          }
  
          if(data.sjzt === '未保存' && (Array.isArray(data.hkjhmx) && data.hkjhmx.length > 0)) {
            this.saveHkjh(false);
          }
  
        };
        load();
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
      // 编辑订单
      handleEditOrder(index, row) {
        this.$set(row, 'isEdit', true);
      },
      // 保存订单
      handleExitEditOrder(index, row) {
        this.$set(row, 'isEdit', false);
  
        // 调用后台保存回款计划方法
        this.saveHkjh();
      },
      // 编辑回款计划（通用）
      handleEdit(index, row) {
        // 将当前行与子表格中的行都置为编辑状态
        this.$set(row, 'isEdit', true);
        if(row.hkmx && Array.isArray(row.hkmx) && row.hkmx.length > 0) {
          for(let idx = 0; idx < row.hkmx.length; idx++) {
            this.$set(row.hkmx[idx], 'isEdit', true);
          }
        }
        // 展开当前行
        if(this.hkjhType != '其他') {
          this.$refs.hkjhTable.toggleRowExpansion(row, true);
        }
      },
      // 保存回款计划（通用）
      handleExitEdit(idx, row) {
        // 校验必填项
        let isValid = this.validateHkjhRow(row);
        if(!isValid) {
          this.$message({
            message: '回款条件、回款方式、回款时间是必填信息，请完善后再保存！',
            type: 'error'
          });
          return;
        }
  
        // 将当前行置为非编辑状态
        this.$set(row, 'isEdit', false);
        // 车载地面类需将当前行子表格行项设置为非编辑状态
        if(row.hkmx && Array.isArray(row.hkmx) && row.hkmx.length > 0) {
          for(let idx = 0; idx < row.hkmx.length; idx++) {
            this.$set(row.hkmx[idx], 'isEdit', false);
          }
        } 
  
        // 折叠当前行
        // this.$refs.hkjhTable.toggleRowExpansion(row, false);
  
        // 退出编辑回款明细后调用后台保存回款计划方法
        this.saveHkjh();
      },
      // 拆分回款计划（车载&地面&备件类）
      handleSplit(index, row) {
        console.log('begin split ');
        if(!this.hkjhTableData || this.hkjhTableData.length < 1) return;
        
        if(row.isEdit) {
          this.$message({
              message: '当前行正在编辑中，请完成编辑后再进行拆分操作！',
              type: 'warning'
            });
            return;
        }
  
        let hasSpliting = false;
        for(let i = 0; i < this.hkjhTableData.length; i++) {
          let tempRow = this.hkjhTableData[i];
          if(!tempRow.isSpliting) continue;
          hasSpliting = true;
          if(tempRow.ggxh !== row.ggxh) {
            this.$message({
              message: '当前有未拆分完成的物料，必须先完成该物料合并后，才能拆分其他物料！',
              type: 'warning'
            });
            return;
          }
        }
        if(hasSpliting) {
          this.$message({
              message: '当前物料，还有其他未完成拆分的行项，必须先完成正在拆分的行项后，才能继续拆分！',
              type: 'warning'
            });
          return;
        }
        
        let qysl = parseFloat(row.qysl); 
        if(qysl <= 0) {
          this.$message({
              message: '当前行签约数量为0，不可继续拆分！',
              type: 'warning'
            });
          return;
        }
  
        // 设置当前行变为可编辑状态
        // this.$set(row, 'isSpliting', true);
        this.$refs['hkjhTable'].toggleRowExpansion(row, true); // 展开当前行
  
        // 在当前行下面新增一行，内容拷贝当前行
        let cloneRow = window.structuredClone(row);
        cloneRow.seq = cloneRow.seq + '-temp';
        cloneRow.mxid = '';  // 新拆分出来的行项明细id赋值为空字符串
        cloneRow.qysl = 0;
        cloneRow.yjhj = 0;
        cloneRow.originQysl = row.qysl;
        cloneRow.originJssl = row.jssl;
        cloneRow.originRow = row;
        // cloneRow.hkmx[0].hktjbz = '拆分出来的';
        console.log('增加一行');
        this.hkjhTableData.splice(index+1, 0, cloneRow); // 插入到表格中
        this.$set(cloneRow, 'isSpliting', true); // 设置新拆分出来的行为拆分状态
        this.$set(cloneRow, 'isEdit', true); // 设置新拆分出来的行为可编辑状态
        // 设置子表格行为编辑状态
        this.handleEdit(null, cloneRow);
        this.$refs['hkjhTable'].toggleRowExpansion(cloneRow, true); // 展开新拆分出来的行
      },
      // 拆分回款计划: 其他类
      handleSplit2(index, row) {
        console.log('begin split ');
        if(!this.hkjhTableData2 || this.hkjhTableData2.length < 1) return;
        if(row.isEdit) {
          this.$message({
              message: '当前行正在编辑中，请完成编辑后再进行拆分操作！',
              type: 'warning'
            });
            return;
        }
        let hasSpliting = false;
        for(let i = 0; i < this.hkjhTableData2.length; i++) {
          let tempRow = this.hkjhTableData2[i];
          if(!tempRow.isSpliting) continue;
          hasSpliting = true;
          if(tempRow.lcb !== row.lcb) {
            this.$message({
              message: '当前有未拆分完成的回款计划，必须先完成拆分后，才能拆分其他物料！',
              type: 'warning'
            });
            return;
          }
        }
        if(hasSpliting) {
          this.$message({
              message: '还有其他未完成拆分的行项，必须先完成正在拆分的行项后，才能继续拆分！',
              type: 'warning'
            });
          return;
        }
  
        let hkbl = parseFloat(row.hkbl);
        if(hkbl <= 0) {
          this.$message({
              message: '当前行项回款比例为0，不可再拆分！',
              type: 'warning'
            });
          return;
        }
  
        // 设置当前行变为可编辑状态
        // this.$set(row, 'isSpliting', true);
  
        // 在当前行下面新增一行，内容拷贝当前行
        let cloneRow = window.structuredClone(row);
        cloneRow.seq = cloneRow.seq + '-temp';
        cloneRow.mxid = '';  // 新拆分出来的行项明细id赋值为空字符串
        cloneRow.hkbl = 0;
        cloneRow.hkje = 0;
        cloneRow.originHkbl = row.hkbl;
        cloneRow.originHkje = row.hkje;
        cloneRow.originYrkje = row.yrkje;
        cloneRow.originHjhje = this.orderTableData[0].hjhhte;
        cloneRow.originRow = row;
        this.hkjhTableData2.splice(index+1, 0, cloneRow); // 插入到表格中
        console.log('增加一行');
        this.$set(cloneRow, 'isSpliting', true); // 设置新拆分出来的行为拆分状态
        this.$set(cloneRow, 'isEdit', true); // 设置新拆分出来的行为可编辑状态
        // 设置子表格行为编辑状态
        this.handleEdit(null, cloneRow);
      },
      // 完成拆分（车载&地面&备件类）
      handleCompleteSplit(index, row) {
        if(!this.hkjhTableData || this.hkjhTableData.length < 1) return;
        /* let originQysl = parseInt(row.originQysl);
        let sumQysl = 0;
        for(let i = 0; i < this.hkjhTableData.length; i++) {
          let tempRow = this.hkjhTableData[i];
          if(!tempRow.isSpliting) continue;
          sumQysl += parseInt(tempRow.qysl);
        }
        if(originQysl !== sumQysl) {
          this.$message({
              message: '拆分后物料的总签约数量为'+sumQysl+", 与拆分前签约数量："+originQysl+"不一致，无法完成拆分，请确认！",
              type: 'warning'
            });
            return;
        } */
        console.log('index: ' + index+', row:' + row);
        if(row.isEdit) {
          this.$message({
              message: "当前行正在编辑中，请先点击保存按钮保存后再进行合并操作！",
              type: 'warning'
            });
            return;
        }
  
        for(let i = 0; i < this.hkjhTableData.length; i++) {
          let tempRow = this.hkjhTableData[i];
          tempRow.seq = i;
          // 将处于拆分状态的行，置为拆分完成状态，同时自动折叠
          if(!tempRow.isSpliting) continue;
          this.$set(tempRow, 'isSpliting', false);
          this.$refs['hkjhTable'].toggleRowExpansion(tempRow, false);
        }
      },
  
      // 完成拆分（其他类）
      handleCompleteSplit2(index, row) {
        if(!this.hkjhTableData2 || this.hkjhTableData2.length < 1) return;
        console.log('index: ' + index+', row:' + row);
        if(row.isEdit) {
          this.$message({
              message: "当前行正在编辑中，请先点击保存按钮保存后再进行合并操作！",
              type: 'warning'
            });
            return;
        }
  
        for(let i = 0; i < this.hkjhTableData2.length; i++) {
          let tempRow = this.hkjhTableData2[i];
          tempRow.seq = i;
          // 将处于拆分状态的行，置为拆分完成状态，同时自动折叠
          if(!tempRow.isSpliting) continue;
          this.$set(tempRow, 'isSpliting', false);
        }
      },
  
  
      // 合并回款计划（车载&地面&备件类）
      handleMerge(index, row) {
        if(index == 0) {
          this.$message({
            message: '第一行无法合并，请选择其他行！',
            type: 'warning'
          });
          return;
        }
  
        // 判断上一行物料与本行物料是否是同一物料
        let preRow = this.hkjhTableData[index - 1];
  
        if(row.isSpliting || preRow.isSpliting) {
          this.$message({
            message: '当前还有未完成拆分的物料，无法进行合并操作！',
            type: 'warning'
          });
          return;
        }
  
        if(row.ggxh !== preRow.ggxh) {
          this.$message({
            message: '无法与上一行物料合并，原因：物料规格不一致！',
            type: 'warning'
          });
          return;
        }
        this.$confirm('请注意，您正在将当前行物料合并到上一行, 合并后该物料回款计划会以上一行为准，当前行回款计划数据无法恢复，是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            
            // 合并物料操作
            console.log('上一行签约数量：' + preRow.qysl+", 本行签约数量：" + row.qysl);
            console.log('上一行预计核减数量：' + preRow.yjhj+", 本行预计核减数量：" + row.yjhj);
            this.$set(preRow, 'qysl', parseInt(preRow.qysl) + parseInt(row.qysl)); // 将当前行的签约数量合并到上一行
            this.$set(preRow, 'yjhj', parseInt(preRow.yjhj) + parseInt(row.yjhj)); // 将当前行的预计核减数量合并到上一行
            let deletedRow = this.hkjhTableData.splice(index, 1);
            console.log('被删除的行项：');
            console.log(deletedRow[0]);
            // 将被合并掉的回款明细行项暂存起来
            this.mergedHkmxRows.push(deletedRow[0]);
            // 重新计算合并后行
            this.reCalcRowWhenChange(preRow);
  
            // 合并回款明细后调用后台保存回款计划方法
            this.saveHkjh();
          })
      },
      // 合并回款计划（其他类）
      handleMerge2(index, row) {
        if(index == 0) {
          this.$message({
            message: '第一行无法合并，请选择其他行！',
            type: 'warning'
          });
          return;
        }
  
        
        let preRow = this.hkjhTableData2[index - 1];
  
        if(row.isSpliting || preRow.isSpliting) {
          this.$message({
            message: '当前还有未完成拆分的回款计划，无法进行合并操作！',
            type: 'warning'
          });
          return;
        }
        // 判断上一行物料与本行物料是否是同一里程碑
        if(row.lcb !== preRow.lcb) {
          this.$message({
            message: '无法与上一行合并，原因：无法跨里程碑合并回款计划！',
            type: 'warning'
          });
          return;
        }
        this.$confirm('请注意，您正在将当前行回款计划合并到上一行, 合并后回款计划会以上一行为准，当前行回款计划数据无法恢复，是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            
            // 合并物料操作
            console.log('上一行回款比例：' + preRow.hkbl+", 本行回款比例：" + row.hkbl);
            console.log('上一行回款金额：' + preRow.hkje+", 本行回款金额：" + row.hkje);
            this.$set(preRow, 'hkbl', (parseFloat(preRow.hkbl) + parseFloat(row.hkbl)).toFixed(4)); // 将当前行的回款比例合并到上一行
            this.$set(preRow, 'hkje', (parseFloat(preRow.hkje) + parseFloat(row.hkje)).toFixed(2)); // 将当前行的回款金额合并到上一行
            let deletedRow = this.hkjhTableData2.splice(index, 1);
            console.log('被删除的行项：');
            console.log(deletedRow[0]);
            // 将被合并掉的回款明细行项暂存起来
            this.mergedHkmxRows.push(deletedRow[0]);
  
            // 合并回款明细后调用后台保存回款计划方法
            this.saveHkjh();
          })
      },
      // 回款条件选择了非其他，清空当前行回款条件备注
      handleHktjbzChange(row) {
        let hktj = row.hktj;
        if(hktj !== '其他') {
          row.hktjbzBak = row.hktjbz;  // 备份当前填写的备注
          this.$set(row, 'hktjbz', '');
        } else {
          if(row.hktjbzBak) {
            this.$set(row, 'hktjbz', row.hktjbzBak);
          }
        }
      },
      // 签约数量变化
      handleQyslChange(row) {
        console.log('签约数量变化');
        if(this.myIsNaN(row.qysl)) {
          row.qysl = 0;
          return;
        }
        let val = parseInt(row.qysl);
        if(val < 0) {
          row.qysl = val = 0;
        }
  
        let originQysl = parseInt(row.originQysl);
        let originJssl = parseInt(row.originJssl);
        console.log('拆分后签约数量: ' + val+', 拆分前签约数量： '+originQysl+', 拆分前结算数量： ' + originJssl);
        if(val > originJssl) {
          this.$set(row, 'qysl', originJssl);
          return;
        }
        if(row.originRow) {
          // 自动更新被拆分行的签约数量
          if(this.myIsNaN(val)) {
            row.originRow.qysl = originQysl;
          } else {
            row.originRow.qysl =  originQysl - val;
          }
          this.reCalcRowWhenChange(row.originRow);
        }
        this.reCalcRowWhenChange(row);
      },
      // 预计核减数量变化
      handleYjhjChange(row) {
        console.log('预计核减数量变化');
        if(this.myIsNaN(row.yjhj)) {
          row.yjhj = 0;
          return;
        }
        let val = parseInt(row.yjhj);
        console.log('row.yjhj ->' + row.yjhj);
        if(val < 0) {
          row.yjhj = val = 0;
        }
        let qysl = parseInt(row.qysl);
        if(val > qysl) {
          val = qysl;
          this.$message({
            message: '预计核减数量不能大于签约数量！',
            type: 'error'
          });
          this.$set(row, 'yjhj', val);
        }
        
        // 重新计算相关数据
        this.reCalcRowWhenChange(row);
      },
      // 回款比例变化（其他类回款计划）
      handleHkblChange(e, row) {
        console.log('回款比例发生变更');
        console.log(e);
        console.log(row);
        if(this.otherOpprateType !== 'hkbl') {
          return;
        }
        let tempHkbl = e.target.value;
        // 回款比例变化后，自动更新本行回款金额以及被拆分行回款比例和回款金额
        if(this.myIsNaN(tempHkbl)) {
          this.$set(row, 'hkbl', 0);
          return;
        }
        let hkbl = row.hkbl = parseFloat(tempHkbl) / 100;  // 实际参与计算和存储的回款比例是除以100的
        let yrkje = parseFloat(row.yrkje);  // 已履约金额
        let originHkbl = parseFloat(row.originHkbl);  // 被拆分行回款比例
        let originHkje = parseFloat(row.originHkje);  // 被拆分行回款金额
        let originHjhje = parseFloat(row.originHjhje); // 被拆分行核减后金额
        let originYrkje = parseFloat(row.originYrkje); // 被拆分行已履约金额
        if(hkbl > originHkbl) {
          hkbl = originHkbl;
          this.$set(row, 'hkbl', hkbl);
        }
  
        // 重新计算本行回款金额
        let currentRowHkje = (originHjhje * hkbl).toFixed(2);
        // 重新计算本行待履约金额
        let currentRowDhkje = (currentRowHkje - yrkje).toFixed(2);
        
  
        // 重新计算被拆分行数值
        // console.log('拆分前回款比例：' + originHkbl+", 新行项回款比例：" + hkbl);
        let originRowHkbl = originHkbl - hkbl;
        let originRowHkje = (originHkje - currentRowHkje).toFixed(2);
        let originRowDhkje = (originRowHkje - originYrkje).toFixed(2); // 被拆分行待履约金额
  
        // 更新视图
        this.$set(row, 'hkje', currentRowHkje);
        this.$set(row, 'dhkje', currentRowDhkje);
        this.$set(row.originRow, 'hkbl', originRowHkbl);
        this.$set(row.originRow, 'hkje', originRowHkje);
        this.$set(row.originRow, 'dhkje', originRowDhkje);
      },
      // 回款金额变化（其他类回款计划）
      handleHkjeChange(row) {
        console.log('回款金额发生变更');
        if(this.otherOpprateType !== 'hkje') {
          return;
        }
        // 回款金额变化后，自动更新本行回款比例以及被拆分行回款比例和回款金额
        console.log('row.hkje: ' + row.hkje);
        if(this.myIsNaN(row.hkje)) {
          this.$set(row, 'hkje', 0);
          return;
        }
        let hkje = parseFloat(row.hkje);  // 本行回款金额
        let yrkje = parseFloat(row.yrkje);  // 本行已履约金额
        let originHkbl = parseFloat(row.originHkbl);
        let originHkje = parseFloat(row.originHkje);
        let originHjhje = parseFloat(row.originHjhje);
        let originYrkje = parseFloat(row.originYrkje); // 被拆分行已履约金额
        console.log('本行回款金额：' + hkje+', 被拆分行回款金额：' + originHkje);
        if(hkje > originHkje) {
          hkje = originHkje;
          this.$set(row, 'hkje', originHkje);
        }
  
        // 重新计算本行回款比例
        let currentRowHkbl = (hkje / originHjhje).toFixed(4);
        console.log('currentRowHkbl: ' + currentRowHkbl);
        // 重新计算本行待履约金额
        let currentRowDhkje = (hkje - yrkje).toFixed(2);
  
        // 重新计算被拆分行回款比例、回款金额
        let originRowHkje = (originHkje - hkje).toFixed(2);
        let originRowHkbl = (originHkbl - currentRowHkbl).toFixed(4);
        let originRowDhkje = (originRowHkje - originYrkje).toFixed(2); // 被拆分行待履约金额
  
        // 更新视图
        this.$set(row, 'hkbl', currentRowHkbl);
        this.$set(row, 'dhkje', currentRowDhkje);
        this.$set(row.originRow, 'hkbl', originRowHkbl);
        this.$set(row.originRow, 'hkje', originRowHkje);
        this.$set(row.originRow, 'dhkje', originRowDhkje);
      },
      // 签约数量或预计核减数量变化后，重新计算相关字段的值
      reCalcRowWhenChange(row) {
        if(!row) return;
        let qysl = parseInt(row.qysl);  // 签约数量
        if(!qysl) {
          this.$set(row, 'qysl', 0);
          qysl = 0; 
        }
        let yjhj = parseInt(row.yjhj);  // 预计核减数量
        if(!yjhj) {
          this.$set(row, 'yjhj', 0);
          yjhj = 0; 
        }
        let qydj = parseFloat(row.qydj);  // 签约单价
        if(!qydj) {
          this.$set(row, 'qydj', 0);
          qydj = 0; 
        }
  
        // 重新计算结算数量
        let jssl = qysl - yjhj; 
        // jssl = jssl.toFixed(2);
        this.$set(row, 'jssl', jssl);
  
        // 重新计算预计核减金额
        let yjhjje = yjhj * qydj;
        yjhjje = yjhjje.toFixed(2);  
        this.$set(row, 'yjhjje', yjhjje);
  
        // 重新计算核减后金额
        let hjhje = (qysl - yjhj) * qydj;
        hjhje = hjhje.toFixed(2);
        this.$set(row, 'hjhje', hjhje);
  
        // 根据核减后金额重新计算子表格回款金额
        if(row.hkmx && Array.isArray(row.hkmx) && row.hkmx.length > 0) {
          for(let idx = 0; idx < row.hkmx.length; idx++) {
            let subRow = row.hkmx[idx];
            // 当前里程碑回款占比  
            let hkzb = parseFloat(subRow.hkzb);
            if(!hkzb) {
              hkzb = 0;
            }
  
            // 重新计算应回款金额
            let hkje = hjhje * hkzb;
            hkje = hkje.toFixed(2);
            this.$set(subRow, 'hkje', hkje);
          }
        } 
  
        // 刷新订单基本信息中的预计核减合同额和核减后合同额
        this.reCalcOrder();
      },
      // 刷新订单基本信息中的预计核减合同额和核减后合同额
      reCalcOrder() {
        console.log('更新订单预计核减金额');
        console.log(this.orderTableData);
        console.log(this.hkjhTableData);
        if(!this.orderTableData || !Array.isArray(this.orderTableData)) {return}
        if(!this.hkjhTableData || !Array.isArray(this.hkjhTableData)) {return}
        let sumHjje = 0;
        this.hkjhTableData.forEach(row => {
          console.log('row.yjhjje ->' + row.yjhjje);
          if(row.yjhjje && !this.myIsNaN(row.yjhjje)) {
            let hjje = parseFloat(row.yjhjje);
            sumHjje += hjje;
          }
        });
        // 订单总预计核减金额
        sumHjje = sumHjje.toFixed(2); 
        // 订单核减后金额
        let orderInfo = this.orderTableData[0];
        // 计算出订单核减后金额
        let hjhje = parseFloat(orderInfo.htje) - sumHjje;
        hjhje = hjhje.toFixed(2);
        // 订单已回款金额
        if(this.myIsNaN(orderInfo.yhkje)) {
          orderInfo.yhkje = '0';
        }
        let yhkje = parseFloat(orderInfo.yhkje);
  
        // 刷新订单预计核减合同额
        this.$set(orderInfo, 'yjhjhte', sumHjje);
        // 刷新订单核减后合同额
        this.$set(orderInfo, 'hjhhte', hjhje);
        // 刷新订单未回款金额
        this.$set(orderInfo, 'whkje', (hjhje - yhkje).toFixed(2));
  
        console.log('更新订单预计核减金额完成');
      },
      // 格式化百分比数值显示
      formatPrecentField(row, col, cellVal) {
        if(this.myIsNaN(cellVal)) {
          cellVal = 0;
        }
        return (cellVal * 100).toFixed(2) + '%';
      },
      // 订单基本信息预计核减金额变化事件
      handleOrderYjhjjeChange(row) {
        if(this.myIsNaN(row.yjhjhte)) {
          this.$set(row, 'yjhjhte', 0);
        }
        if(this.myIsNaN(row.yhk)) {
          this.$set(row, 'yhk', 0);
        }
        let yjhjhte = parseFloat(row.yjhjhte);
        let yhk = parseFloat(row.yhk);
        console.log('订单预计核减金额变更！' + row.yjhjhte);
        let rowHtje = parseFloat(row.htje);
        let hjhhte = (rowHtje - yjhjhte).toFixed(2);
        console.log('rowHtje: ' + rowHtje+', yjhjhte: ' + yjhjhte + ',yhk: ' + yhk);
        let whk = (rowHtje - yjhjhte - yhk).toFixed(2);
        if(hjhhte < 0) {
          hjhhte = 0;
          this.$set(row, 'yjhjhte', rowHtje);
        }
        this.$set(row, 'hjhhte', hjhhte);
        this.$set(row, 'whkje', whk);
  
        // 更新其他类回款计划表格中关联的数值
        if(this.hkjhTableData2 && Array.isArray(this.hkjhTableData2)) {
          for(let idx = 0; idx < this.hkjhTableData2.length; idx++) {
            let row = this.hkjhTableData2[idx];
            // 根据新的核减后金额和每个里程碑所占的回款比例重新计算对应的回款金额
            let rowHkbl = row.hkbl;
            let newHkje = (hjhhte * rowHkbl).toFixed(2);
            this.$set(row, 'hkje', newHkje);
            // console.log('里程碑：' + row.lcb + ', 核减后合同额：' + hjhhte+', 回款比例：' + rowHkbl+', 回款金额：' + newHkje);
          }
        }
      },
      validateHkjhRow(row) {
        // 校验必填项
        console.log(row);
        let isValid = true;
        if(this.hkjhType == '其他') {
          if(!row.hktj || (Array.isArray(row.hktj) && row.hktj.length < 1) || !row.hkfs || !row.hksj) {
            isValid = false;
          }
        } else {
          if(!row.hkmx || !Array.isArray(row.hkmx) || row.hkmx.length < 0) {
            isValid = false;
          } else {
            for(let idx = 0; idx < row.hkmx.length; idx++) {
              let hkmxRow = row.hkmx[idx];
              if(!hkmxRow.hktj || (Array.isArray(hkmxRow.hktj) && hkmxRow.hktj.length < 1) || !hkmxRow.hkfs || !hkmxRow.hksj) {
                isValid = false;
                break;
              }
            }
          }
        }
        return isValid;
      },
      // 锁定回款计划
      handleLock(action) {
        let requestLock = async() => {
          if(cs.noLogin()){
            await cs.login(this.elePropObj.username,this.elePropObj.password);
          }
          console.log('锁定回款计划,请求参数：');
          console.log(this.recordId);
          if(!action) {
            action = '锁定';
          }
  
          // 检查是否有未保存的回款计划明细
          let hasNotSaveRow = false;
          let tableData = this.hkjhType === '其他' ? this.hkjhTableData2 : this.hkjhTableData;
          for(let hkjhRow of tableData) {
            console.log(hkjhRow);
            if(hkjhRow.isEdit) {
              hasNotSaveRow = true;
              break;
            }
            if(hkjhRow.hkmx && Array.isArray(hkjhRow.hkmx) && hkjhRow.hkmx.length > 0) {
              for(let idx = 0; idx < hkjhRow.hkmx.length; idx++) {
                if(hkjhRow.hkmx[idx].isEdit) {
                  hasNotSaveRow = true;
                  break;
                }
              }
            }
            if(hasNotSaveRow) {
              break;
            }
          }
          if(hasNotSaveRow) {
            this.$message({
                message: '还有未保存的回款计划，请保存后再继续当前操作！',
                type: 'error'
              });
              return;
          }
  
  
          // 空值校验
          let isValid = true;
          for(let hkmx of tableData) {
            console.log(hkmx);
            if(!this.validateHkjhRow(hkmx)) {
              isValid = false;
              break;
            }
          }
          if(!isValid) {
            this.$message({
                message: '回款条件、回款方式、回款时间是必填信息，请完善后再继续当前操作！',
                type: 'error'
              });
              return;
          }
  
          // 校验： 只有回款明细中的回款金额相加等于核减后合同额，才能设置为基准版回款计划！
          /* let orderHjhje = parseFloat(this.orderTableData['hjhhte']);  // 订单核减后合同额
          if(this.hkjhType === '其他') {
            let sumHkmxHjhje = 0; // 累计所有回款明细核减后预计回款金额
            for(let hkmx of this.hkjhTableData2) {
              sumHkmxHjhje += parseFloat(hkmx.hkje);
            }
            if(orderHjhje != sumHkmxHjhje) {
              this.$message({
                message: '当前回款计划所有明细中的预计回款金额相加不等于订单核减后金额，无法设置为基准版回款计划！',
                type: 'error'
              });
              return;
            }
          } else if (this.hkjhType === '车载地面') {
            let sumHkmxHjhje = 0; // 累计所有回款明细核减后预计回款金额
            for(let hkmx of this.hkjhTableData) {
              sumHkmxHjhje += parseFloat(hkmx.yjhjje);
            }
            if(orderHjhje != sumHkmxHjhje) {
              this.$message({
                message: '当前回款计划所有明细中的预计回款金额相加不等于订单核减后金额，无法设置为基准版回款计划！',
                type: 'error'
              });
              return;
            }
          } */
          let result = cs.openCall("Hkjh", "sdhkjh", [this.recordId, action]); 
          console.log('后端返回：');
          console.log(result.data.zt);
          if(result.data.zt == 'true') {
            let tips = '';
            if('基准' === action) {
              tips = '已将当前回款计划设置为基准版，后续只能在该版本回款计划上进行履约操作！'
              this.isLocked = true;
              this.isJZVersion = true;
            } else {
              tips = '锁定成功！';
              this.isLocked = true;
            }
            this.$message({
              message: tips,
              type: 'success'
            });
  
            this.initData();
          } else {
            let tips = '';
            if('基准' === action) {
              tips = '设置基准版失败';
            } else {
              tips = '锁定失败';
            }
            this.$message({
              message: tips+'，原因：' + result.data.message,
              type: 'error'
            });
          }
        }
        let tips = '';
        if('基准' === action) {
          tips = '您正在将当前版本回款计划设置为基准版，设置为基准版之后，后续只能在该版回款计划上做认款履约，每个订单下只能有一个基准版本回款计划，此操作不可撤销，是否继续？';
        } else {
          tips = '回款计划锁定后将无法再编辑，是否继续?';
        }
        this.$confirm(tips, '注意', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            requestLock();
          }
        );
      },
      // 提交履约明细
      handleSubmitLymx() {
        let lymxArr = [];
        if(this.hkjhType === '其他') {
          // 获取其他类当前所有履约明细数据
          for(let hkmxRow of this.hkjhTableData2) {
            if(parseFloat(hkmxRow.dhkje) < 0) {
              this.$message({
                message: '回款计划明细的实际履约金额大于了计划上的待履约金额，请检查后再提交！',
                type: 'error'
              });
              return;
            }
            let lyxxArr = hkmxRow.lyxx;
              if(lyxxArr && Array.isArray(lyxxArr)) {
                for(let lyxxRow of lyxxArr) {
                  lymxArr.push(lyxxRow);
                }
              }
          }
        } else {
          // 获取车载地面类当前所有履约明细数据
          for(let hkjhMxRow of this.hkjhTableData) {
            for(let hkmxRow of hkjhMxRow.hkmx) {
              if(parseFloat(hkmxRow.dhkje) < 0) {
                this.$message({
                  message: '回款计划明细的实际履约金额大于了计划上的待履约金额，请检查后再提交！',
                  type: 'error'
                });
                return;
              }
              let lyxxArr = hkmxRow.lyxx;
              if(lyxxArr && Array.isArray(lyxxArr)) {
                for(let lyxxRow of lyxxArr) {
                  lymxArr.push(lyxxRow);
                }
              }
            }
          }
        }
  
        let requestSubmitLymx = async() => {
          if(cs.noLogin()){
            await cs.login(this.elePropObj.username,this.elePropObj.password);
          }
          console.log('提交履约明细,请求参数：');
          console.log(this.lymxArr);
          let result = cs.openCall("Hkjh", "plsdlyxx", [JSON.stringify(lymxArr)]); 
          console.log('后端返回：');
          console.log(result.data.zt);
          if(result.data.zt == 'true') {
            // 提交后重新刷新数据
            this.initData();
            this.$message({
              message: '提交成功！',
              type: 'success'
            });
          } else {
            this.$message({
              message: '提交失败，原因：' + result.data.message,
              type: 'error'
            });
          }
        }
        let tips = '提交履约明细后，当前已添加的履约明细将不能再编辑，但还可以添加新的履约明细，要继续吗？';
        this.$confirm(tips, '注意', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            requestSubmitLymx();
          }
        );
      },
      // 调用后台方法保存回款计划以及订单数据
      saveHkjh(isTip) {
  
        let hkjhTableData = this.hkjhType === '车载地面' ? this.hkjhTableData : this.hkjhTableData2;
        let hkjhInfo = window.structuredClone(hkjhTableData);
  
        // 重新赋值序号(将拆分出来的临时序号更正为正式序号保存)
        if(hkjhInfo && Array.isArray(hkjhInfo)) {
          for(let idx = 0; idx < hkjhInfo.length; idx++) {
            hkjhInfo[idx].seq = idx + 1;
          }
        }
  
        // 将被删除掉的行项添加到请求参数中
        if(this.mergedHkmxRows.length > 0) {
          for(let idx = 0; idx < this.mergedHkmxRows.length; idx++) {
            let deletedRow = this.mergedHkmxRows[idx];
            deletedRow.sfsc = '是';
            hkjhInfo.push(deletedRow);
          }
        }
  
        if(this.hkjhType === '其他') {
            hkjhInfo.forEach(hkjhInfo =>{        hkjhInfo.dhkje = hkjhInfo.dhkje.toString();      })
        }
  
        let requestData = {
          orderInfo: this.orderTableData[0],
          hkjhInfo: hkjhInfo
        };
  
        let requestSave = async() => {
  
          this.orderLoading = true;
          this.hkMxLoading = true;
          if(cs.noLogin()){
            await cs.login(this.elePropObj.username,this.elePropObj.password);
          }
          console.log('保存回款计划,请求参数：');
          console.log(requestData);
          let result = cs.openCall("Hkjh", "bchkmx", [this.recordId, JSON.stringify(requestData)]); 
          this.orderLoading = false;
            this.hkMxLoading = false;
          if(result.data.zt == 'true') {
            if(isTip === true) {
              this.$message({
                message: '保存成功!',
                type: 'success'
              });
            }
            // 清空本地暂存的被删除行项
            this.mergedHkmxRows = [];
            this.originOrderYjhjje = this.orderTableData[0].yjhjhte;
  
            // 重新加载数据
            this.initData();
          } else {
            if(isTip) {
              this.$message({
                message: '保存失败，原因：' + result.data.message,
                type: 'error'
              });
            }
          }
        }
        requestSave(); 
      },
      myIsNaN(val) {
        return parseFloat(val).toString() == 'NaN';
      },
      // 添加履约明细
      addLyRow(mxid, parentRow) {
        console.log(mxid);
        console.log(parentRow);
        // 创建履约新行项，赋默认值
        let lyRow = {
          mxid: mxid,  // 回款计划明细id
          ddid: this.orderId,  // 订单id
          jhid: this.recordId, // 回款计划id
          isEdit: true,   // 是否编辑状态
          lyid: '',   // 履约id
          sfsc: '否',  // 删除标识
          jllx: this.hkjhType,  // 回款计划记录类型
          lcb: parentRow.hklb, // 里程碑名称
          lyfpsj: this.formatDate(new Date(), "yyyy-MM-dd HH:mm:ss")
        };
        parentRow.lyxx.push(lyRow);
      },
      editLyRow(row) {
        row.originLyje = row.lyfpje;
        this.$set(row, 'isEdit', true);
      },
      saveLyRow(row, parentRow, action) {
        console.log(row);
        action = action || '保存';
        console.log('action: ' + action);
        if(action == '保存') {
          if(parseFloat(parentRow.dhkje) < 0) {
            this.$message({
              message: '填写的履约分配金额不能大于回款计划中剩余未履约金额！',
              type: 'error'
            });
            return;
          }
          if(row.rkbh==null || row.rkbh=="") {
            this.$message({
              message: '认款编号不能为空！',
              type: 'error'
            });
            return;
          }
  
          this.$set(row, 'isEdit', false);
        }
        let requestSave = async() => {
          if(cs.noLogin()){
            await cs.login(this.elePropObj.username,this.elePropObj.password);
          }
          console.log(action+'履约明细, 请求参数：');
          console.log(row);
          let result = cs.openCall("Hkjh", "bclyxx", [JSON.stringify(row)]); 
          if(result.data && result.data.zt == 'true') {
            this.$message({
              message: action+'成功!',
              type: 'success'
            });
            this.initData();
            return true;
          } else {
            if(action === '保存') {
              this.$set(row, 'isEdit', true);
            }
            this.$message({
              message: action+'失败，原因：' + (result.data ? result.data.message : "调用后台方法出错！"),
              type: 'error'
            });
            return false;
          }
        }
        return requestSave(); 
      },
      delLyRow(_this, parentRow) {
        let row = _this.row;
        row.sfsc = '是';
        if(!row.isEdit || row.lyid) {
          // 为了提高页面响应速度，先在前端做删除
          let deletedItem = parentRow.lyxx.splice(_this.$index,1)[0];
          this.saveLyRow(row, parentRow, '删除')
            .then(result => {
              // 如果后台返回删除失败，恢复前端删除的数据
              if(result !== true) {
                parentRow.lyxx.splice(_this.$index, 0, deletedItem);
              }
            });
        } else {
          parentRow.lyxx.splice(_this.$index,1);
        }
      },
      showRkTableDialog(row) {
        let queryRkData = async() => {
          if(cs.noLogin()){
            await cs.login(this.elePropObj.username,this.elePropObj.password);
          }
          let result = cs.openCall("Hkjh", "lycxrk", [this.orderId]); 
          if(result.data.zt === 'true') {
            this.rkTableData = result.data.message;
            this.rkDialogVisible = true;
            this.selectingRkLyRow = row;
          } else {
            this.$message({
              message: '查询认款信息失败，原因：' + result.data.message,
              type: 'error'
            });
          }
        }
        queryRkData(); 
      },
      // 选择认款记录处理函数(自动带值)
      handleSelectRkRow(rkRow) {
        // console.log('选中的行项：');
        // console.log(rkRow);
        // console.log('当前正在选择认款的履约明细行项：');
        // console.log(this.selectingRkLyRow);
        // 将所选择的认款记录中的字段填充到履约行项中
        this.$set(this.selectingRkLyRow, 'rksj', rkRow.shrq); // 认款日期
        this.$set(this.selectingRkLyRow, 'rkbh', rkRow.rkbh); // 认款编号
        this.$set(this.selectingRkLyRow, 'rkid', rkRow.rkid); // 认款Id
        this.$set(this.selectingRkLyRow, 'wlyje', rkRow.wlyje); // 未履约金额
        this.rkDialogVisible = false;
      },
      handleLyJeChange(lyRow, hkmxRow) {
        /*
        // 校验填写的履约金额是否大于所选择认款的未履约金额
        if(!lyRow.wlyje) {
          lyRow.wlyje = '0';
        }
        if(!lyRow.lyfpje) {
          lyRow.lyfpje = '0';
        }
        if(!lyRow.originLyje) {
          lyRow.originLyje = '0';
        }
        let originLyje = parseFloat(lyRow.originLyje); // 编辑履约前，原履约分配金额
        let lyfpje = parseFloat(lyRow.lyfpje);  // 当前填写的履约分配金额
        let wlyje = parseFloat(lyRow.wlyje);  // 履约待分配金额
        let currentRkbh = lyRow.rkbh;
        if(currentRkbh && parseFloat(lyRow.originLyje) != 0) {
          // 编辑履约明细时，如果之前已经有保存的履约金额，需要更新所有关联同笔认款的履约明细行项可分配履约金额的值为最新值（将之前填写的履约金额还回去，否则该笔认款的待履约金额就不对了）
          wlyje = wlyje + (originLyje - lyfpje);  // 根据当前填写的履约分配金额和原来保存的履约分配金额，实时计算当前待履约金额
          if(this.hkjhType == '其他') {
            // 其他类
            for(let hkjhmxRow of this.hkjhTableData2) {
              for(let lyRow of hkjhmxRow.lyxx) {
                if(currentRkbh === lyRow.rkbh) {
                  lyRow.wlyje = wlyje;
                }
              }
            }
          } else {
            // 车载地面类
            for(let hkjhmxRow of this.hkjhTableData) {
              for(let hkjhLcbMxRow of hkjhmxRow.hkmx) {
                for(let lyRow of hkjhLcbMxRow.lyxx) {
                  if(currentRkbh === lyRow.rkbh) {
                    lyRow.wlyje = wlyje;
                  }
                }
              }
            }
          }
        } 
        if(lyfpje > wlyje) {
          console.log('lyfpje: ' + lyfpje+", wlyje: " + wlyje);
          this.$message({
            message: '填写的履约分配金额不能大于所选认款中剩余未履约金额！',
            type: 'error'
          });
          lyRow.lyfpje = lyRow.wlyje;
          return;
        }
       */
       console.log(lyRow);
  
        // 更新回款明细行项上的已履约金额和待履约金额
        let sumLyfpje = 0;
        if(Array.isArray(hkmxRow.lyxx) && hkmxRow.lyxx.length > 0) {
          for(let lyxxRow of hkmxRow.lyxx) {
             let lyfpjeStr = lyxxRow.lyfpje ? lyxxRow.lyfpje : '0';
             sumLyfpje += parseFloat(lyfpjeStr);
             
          }
        }
        sumLyfpje = sumLyfpje.toFixed(6);
        let hkje = parseFloat(hkmxRow.hkje);
        hkmxRow.yrkje = sumLyfpje;
        hkmxRow.dhkje = hkje - sumLyfpje;
      },
      // yyyy-MM-dd HH:mm:ss
      formatDate(date, fmt) {
        var o = {
            "M+": date.getMonth() + 1, //月份 
            "d+": date.getDate(), //日 
            "H+": date.getHours(), //小时 
            "m+": date.getMinutes(), //分 
            "s+": date.getSeconds(), //秒 
            "q+": Math.floor((date.getMonth() + 3) / 3), //季度 
            "S": date.getMilliseconds() //毫秒 
        };
        if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (date.getFullYear() + "").substr(4 - RegExp.$1.length));
        for (var k in o)
        if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
        return fmt;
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
  