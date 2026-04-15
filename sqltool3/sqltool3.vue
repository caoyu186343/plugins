<template>
    <div class="sqlTool3" v-loading="tool.loading">
        <el-row :gutter="5">
            <el-col :span="7">
                <el-row :gutter="5">
                    <el-col :span="16">
                        <el-input size="small"
                                  v-model="tool.tables.filter"
                                  clearable
                                  placeholder="输入关键字查找表"
                                  style="margin:0px 0;"
                                  @input="inputFilter"
                        >
                            <el-button size="small" slot="append" icon="el-icon-refresh" @click="listTables();"></el-button>
                        </el-input>
                    </el-col>
                    <el-col :span="8">
                        <el-select
                                size="small"
                                v-model="tool.tables.option"
                                @change="changeTables"
                        >
                            <el-option v-for="(option,index) in tool.tables.options"
                                       :key="index"
                                       :label="option.label"
                                       :value="option.value"
                            ></el-option>
                        </el-select>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col style="padding-top:5px;">
                        <el-table
                                  class="objTable"
                                  size="mini"
                                  :data="tool.tables.res"
                                  style="width: 100%;"
                                  stripe
                                  border
                                  height="28vh"
                                  highlight-current-row
                                  @current-change="selectTable"
                        >
                            <el-table-column
                                    prop="schemetableName"
                                    label="对象名"
                            >
                                <template slot-scope="scope">
                                    <span @click.right.prevent="showMenu(scope.row,$event);">{{ scope.row.schemetableName }}</span>
                                </template>
                            </el-table-column>
                            <el-table-column
                                    prop="label"
                                    label="标签"
                            >
                            </el-table-column>
                            <el-table-column
                                    prop="type"
                                    label="类型"
                            >
                            </el-table-column>
                            <el-table-column
                                    prop="prefix"
                                    label="对象前缀"
                            >
                            </el-table-column>
                        </el-table>
                    </el-col>
                </el-row>

                <el-row style="margin-top:5px;" v-if="tool.fields.table">
                    <el-col>
                        <el-collapse v-model="tool.fields.collapse">
                            <el-collapse-item :title="(tool.fields.title || '字段列表')" name="fields">
                                <el-input
                                        size="small"
                                        v-model="tool.fields.keyword"
                                    @input="filterFieldInput"
                                        clearable
                                        placeholder="输入字段名/描述关键字（可用英文逗号分隔）"
                                        style="margin-bottom:6px;"
                                />
                                <div class="fieldMoreBar" style="margin-bottom:6px;">
                                    <span class="fieldMoreTxt">已加载：{{(tool.fields.source[tool.fields.table]||[]).length}}{{tool.fields.total?'/'+tool.fields.total:''}}</span>
                                    <el-button
                                        size="mini"
                                        type="primary"
                                        plain
                                        :loading="tool.fields.loadingMore"
                                        :disabled="!tool.fields.hasMore || tool.fields.loadingMore"
                                        @click="loadMoreFields"
                                    >加载更多字段</el-button>
                                </div>
                                <el-table
                                    height="58vh"
                                        class="fieldTable"
                                        size="medium"
                                        stripe
                                        border
                                        v-loading="tool.fields.loading"
                                    :data="tool.fields.tables[tool.fields.table] || []"
                                >
                                    <el-table-column type="index" label="#" width="50" align="center" />
                                    <el-table-column label="字段" prop="schemefieldName" min-width="140" />
                                    <el-table-column label="描述" prop="labelName" min-width="140" />
                                    <el-table-column label="关联ID" prop="relationId" min-width="140" />
                                    <el-table-column label="类型" min-width="80" align="center">
                                        <div slot-scope="scope">{{getFieldType(scope.row.schemefieldType)}}</div>
                                    </el-table-column>
                                    <!-- <el-table-column label="关联对象" min-width="120" align="center">
                                        <el-link slot-scope="scope" v-if="scope.row.lookup" @click="viewLookup(scope.row.lookup);">
                                            {{scope.row.lookup.schemetable_name}}（{{scope.row.lookup.label}}）
                                        </el-link>
                                    </el-table-column> -->
                                </el-table>
                            </el-collapse-item>
                        </el-collapse>
                    </el-col>
                </el-row>
            </el-col>
            <el-col :span="17">
                <el-tabs type="border-card" value="sqlTab" @tab-click="changeTab">
                    <el-tab-pane label="SQL" name="sqlTab">
                        <el-row>
                            <el-col :span="24">
                                <div class="sqlEditorWrap">
                                    <pre class="sqlEditorHl"><code ref="sqlHlCode" class="sqlEditorCode" v-html="sqlHighlightHtml"></code></pre>
                                    <textarea
                                            id="sqlcode"
                                            ref="sqlTa"
                                            class="sqlEditorTa"
                                            wrap="soft"
                                            v-model="tool.sql.code"
                                            placeholder="请输入 SQL"
                                            @input="sqlCodeInput"
                                            @scroll="syncSqlScroll"
                                            @click="syncSqlScroll"
                                            @mouseup="syncSqlScroll"
                                            @keyup="syncSqlScroll"
                                            @focus="syncSqlScroll"
                                    ></textarea>
                                </div>
                            </el-col>
                        </el-row>
                        <el-row v-if="tool.sql.validation && tool.sql.validation.message">
                            <el-col :span="24" style="padding-top:6px;">
                                <el-alert
                                        :type="tool.sql.validation.level"
                                        :closable="false"
                                        show-icon
                                        :title="tool.sql.validation.message"
                                />
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24" style="padding:1em;">
                                <el-button type="primary" size="small" icon="el-icon-s-promotion" @click="executeSql">执行</el-button>
                                <el-button type="info" size="small" icon="el-icon-brush" @click="clearSql">清空</el-button>
                                <el-button type="success" size="small" icon="el-icon-s-claim" @click="saveSql">保存</el-button>
                                <el-link v-if="tool.sql.history.length>0"
                                         :underline="false"
                                >&nbsp;浏览器缓存</el-link>
                                <el-select v-if="tool.sql.history.length>0"
                                           size="small"
                                           style="margin-left:1em;"
                                           v-model="tool.sql.code"
                                           placeholder="SQL执行历史"
                                >
                                    <el-option v-for="(item,index) in tool.sql.history"
                                               :key="index"
                                               :label="item.name"
                                               :value="item.code"
                                    >
                                        <el-link>{{item.name}}</el-link>&nbsp;
                                        <el-link title="删除"
                                                 class="el-icon-delete"
                                                 @click="delHistory(item,'sql');"
                                        ></el-link>
                                    </el-option>
                                </el-select>
                                <el-link v-if="tool.sql.expHistory.length>0"
                                         :underline="false"
                                >&nbsp;云导出历史</el-link>
                                <el-select v-if="tool.sql.expHistory.length>0"
                                           size="small"
                                           style="margin-left:1em;"
                                           v-model="tool.sql.code"
                                           placeholder="导出历史SQL"
                                >
                                    <el-option v-for="(item,index) in tool.sql.expHistory"
                                               :key="index"
                                               :label="item.name"
                                               :value="item.sqlstr"
                                    >
                                        <el-link>{{item.name}}</el-link>&nbsp;
                                        <el-link title="删除"
                                                 class="el-icon-delete"
                                                 @click="delSqlHistory(item);"
                                        ></el-link>&nbsp;
                                        <el-link title="重命名"
                                                 class="el-icon-edit"
                                                 @click="renameSqlHistory(item);"
                                        ></el-link>
                                    </el-option>
                                </el-select>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24" style="padding:1em;">
                                <el-tabs type="border-card" v-model="tool.sql.tab">
                                    <el-tab-pane v-for="(res,index) in tool.sql.res" :key="index" :label="'执行结果'+(index+1)" :name="'result'+index">
                                        <el-row style="margin-bottom: 0.5em;">
                                            <el-col :span="16">{{res.sql}}</el-col>
                                            <el-col :span="8" class="resBtn">
                                                <el-select size="small"
                                                           v-model="tool.sql.excel.type"
                                                           placeholder="选择要执行的操作"
                                                >
                                                    <el-option v-for="(type,ei) in tool.sql.excel.types"
                                                               :key="ei"
                                                               :label="type.label"
                                                               :value="type.value"
                                                    >
                                                        <el-button :icon="type.icon"
                                                                   size="mini"
                                                                   type="text"
                                                                   @click="doData(index,type.value);"
                                                        >{{type.label}}</el-button>
                                                    </el-option>
                                                </el-select>
                                            </el-col>
                                            <el-col>
                                                <el-link type="danger" :underline="false">{{res.error}}</el-link>
                                            </el-col>
                                        </el-row>
                                        <el-table :data="res.data"
                                                  style="width:300%;"
                                                  height="70vh"
                                                  border
                                                  stripe
                                                  size="small"
                                                  :show-overflow-tooltip="true"
                                                  @selection-change="((arr)=>{selectData(arr,index);})"
                                        >
                                            <el-table-column type="index" width="50" align="center"></el-table-column>
                                            <el-table-column label="复制" width="140" align="center" fixed="left">
                                                <template slot-scope="scope">
                                                    <el-button type="text" size="mini" @click="copyRow(scope.row,'id')">复制ID</el-button>
                                                    <el-button type="text" size="mini" @click="copyRow(scope.row,'name')">复制名称</el-button>
                                                </template>
                                            </el-table-column>
                                            <el-table-column type="selection"
                                                             width="50"
                                                             align="center"
                                            >
                                            </el-table-column>
                                            <el-table-column v-for="(label,field) in res.header"
                                                             :key="field"
                                            >
                                                <template slot="header">
                                                    <div class="resultHeader"
                                                         :title="label"
                                                    >{{label}}</div>
                                                </template>
                                                <el-table-column :class-name="'data'">
                                                    <template slot="header">
                                                        <div class="resultHeader"
                                                             :title="field"
                                                        >{{field}}</div>
                                                    </template>
                                                    <template slot-scope="scope">
                                                        <div class="resultData"
                                                             title="双击查看更多内容"
                                                             v-html="res.format[field](scope.row[field])"
                                                             @dblclick="showMore(res.format[field](scope.row[field]));"
                                                        ></div>
                                                    </template>
                                                </el-table-column>
                                            </el-table-column>

                                        </el-table>
                                        <el-row style="margin-top: 1em;">
                                            <el-col :span="20">
                                                <el-pagination
                                                        background
                                                        layout="total, sizes, prev, pager, next"
                                                        :total="res.total"
                                                        :page-size="res.size"
                                                        :pager-count="11"
                                                        :page-sizes="[100, 200, 500 , 999999]"
                                                        :current-page.sync="res.current"
                                                        @current-change="queryCurrent"
                                                        @size-change="querySizeChange"
                                                >
                                                </el-pagination>
                                            </el-col>-
                                            <el-col :span="4">
                                                <div class="useTime">耗时{{res.time}}ms</div>
                                            </el-col>
                                        </el-row>
                                    </el-tab-pane>
                                </el-tabs>
                            </el-col>
                        </el-row>
                    </el-tab-pane>
                    <el-tab-pane name="scriptTab" label="JS">
                        <el-row>
                            <el-col :span="24" style="padding-bottom: 0.5em;">
                                <el-table :data="tool.script.help.list"
                                          size="small"
                                          height="30vh"
                                          border
                                          stripe
                                >
                                    <el-table-column label="JS（Javascript）使用说明" align="center">
                                        <el-table-column type="index" label="序号" align="center">
                                        </el-table-column>
                                        <el-table-column v-for="(header,index) in tool.script.help.header"
                                                         :key="index"
                                                         :prop="header.field"
                                                         :align="helpAlign(header.field)"
                                                         :width="helpWidth(header.field)"
                                        >
                                            <div slot="header" style="text-align: center;">{{header.label}}</div>
                                        </el-table-column>
                                    </el-table-column>
                                </el-table>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-input id="jscode"
                                          type="textarea"
                                          :rows="10"
                                          v-model="tool.script.code"
                                          @keydown.tab.native.prevent="inputTab"
                                          @input="scriptInput"
                                          :placeholder="tool.script.placeholder"
                                />
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24" style="padding:1em;">
                                <el-button type="primary" size="small" icon="el-icon-s-promotion" @click="executeScript" >执行</el-button>
                                <el-button type="info" size="small" icon="el-icon-brush" @click="clearScript">清空</el-button>
                                <el-button type="success" size="small" icon="el-icon-s-claim" @click="saveScript">保存</el-button>
                                <el-select v-if="tool.sql.history.length>0"
                                           size="small"
                                           style="margin-left:1em;"
                                           v-model="tool.script.code"
                                           placeholder="JS执行历史"
                                >
                                    <el-option v-for="(item,index) in tool.script.history"
                                               :key="index"
                                               :label="item.name"
                                               :value="item.code"
                                    >
                                        <el-link>{{item.name}}</el-link>&nbsp;
                                        <el-link title="删除"
                                                 class="el-icon-delete"
                                                 @click="delHistory(item,'script');"
                                        ></el-link>
                                    </el-option>
                                </el-select>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24"></el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-table
                                        v-if="tool.script.result.length!=0"
                                        :data="tool.script.result"
                                        style="width: 100%;"
                                        stripe
                                        border
                                        height="50vh"
                                >
                                    <el-table-column
                                            v-for="(title,idx) in tool.script.titles"
                                            :key="idx"
                                            :prop="title.field"
                                            :label="title.text"
                                    >
                                    </el-table-column>
                                </el-table>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24" v-html="tool.script.html">
                            </el-col>
                        </el-row>
                    </el-tab-pane>
                    <el-tab-pane label="导入" name="excelTab">
                        <el-row>
                            <el-col>
                                <el-tabs type="border-card" v-model="tool.excel.tab" @tab-click="changeImpTab">
                                    <el-tab-pane :label="'选择【'+tool.excel.table.label+'】模板表头'"
                                                 name="impHeader"
                                                 v-loading="tool.excel.headers.all.length==0"
                                                 element-loading-text="请点击左侧对象列表选择对象"
                                    >
                                        <el-transfer v-model="tool.excel.headers.select"
                                                     filterable
                                                     :titles="['全部字段', '导入字段']"
                                                     :data="tool.excel.headers.all"
                                        >
                                        </el-transfer>
                                        <el-link v-if="tool.excel.headers.select.length>0"
                                                 type="primary"
                                                 @click="downloadTemplate"
                                        >下载【{{tool.excel.table.label}}】模板</el-link>
                                    </el-tab-pane>
                                    <el-tab-pane :label="'选择【'+tool.excel.table.label+'】数据文件'"
                                                 name="impFile"
                                                 :disabled="tool.excel.headers.all.length==0||tool.excel.headers.select.length==0"
                                    >
                                        <el-upload action="#"
                                                   drag
                                                   :auto-upload="false"
                                                   accept=".xls,.xlsx"
                                                   :on-change="importExcel"
                                                   :show-file-list="false"
                                                   v-if="tool.excel.headers.select.length>0"
                                        >
                                            <i class="el-icon-upload"></i>
                                            <div class="el-upload__text">将文件拖到此处，或<em>点击导入</em></div>
                                            <div class="el-upload__tip" slot="tip">只能选择xls/xlsx文件</div>
                                        </el-upload>
                                        <el-progress :percentage="tool.excel.percent.value"></el-progress>
                                    </el-tab-pane>
                                </el-tabs>
                            </el-col>
                            <el-col>
                                <el-card>
                                    <div slot="header">表格数据预览（可粘贴Excel表格内容）</div>
                                    <div class="excel-html" contenteditable="true" v-html="tool.excel.html"></div>
                                </el-card>
                            </el-col>
                        </el-row>
                    </el-tab-pane>
                </el-tabs>
            </el-col>
        </el-row>

        <div
                v-show="tool.tables.menu.show"
                style="position:fixed;z-index:2020;left:0;top:0;width:100vw;height:100vh;"
                @click="hideMenu"
                @click.right="hideMenu"
        ></div>
        <el-card
                v-show="tool.tables.menu.show"
                :style="`width:120px;position:absolute;z-index:2021;left:${tool.tables.menu.x}px;top: calc(${tool.tables.menu.y}px - 5vh);`"
        >
            <el-row>
                <el-col class="menuItem">
                    <el-link icon="el-icon-search" @click="addSql('query',1);">直接查询</el-link>
                </el-col>
                <el-col class="menuItem">
                    <el-link icon="el-icon-document-add" @click="addData">新增数据</el-link>
                </el-col>
                <el-col class="menuItem">
                    <el-link icon="el-icon-zoom-in" @click="addSql('query');">查询SQL</el-link>
                </el-col>
                <el-col class="menuItem">
                    <el-link icon="el-icon-edit" @click="addSql('update');">修改SQL</el-link>
                </el-col>
                <el-col class="menuItem">
                    <el-link icon="el-icon-document" @click="viewTable">查看字段</el-link>
                </el-col>
            </el-row>
        </el-card>
        <el-dialog :title="tool.editor.title"
                   :visible.sync="tool.editor.show"
                   width="70%"
                   height="70vh"
                   top="5vh"
                   :destroy-on-close="true"
                   :close-on-click-modal="false"
                   :modal="true"
                   :before-close="editorClose"
                   append-to-body
        >
            <el-row :gutter="10" v-show="tool.editor.step=='header'">
                <el-col :span="21" style="padding:5px;">
                    <el-input size="small"
                              v-model="tool.editor.header.keyword"
                              @input="anchorHeader"
                    >
                        <template slot="suffix">
                            <div style="margin-top:0.5em;">
                                {{tool.editor.header.an+1}}/{{tool.editor.header.anchors.length}} 个匹配项
                            </div>
                        </template>
                    </el-input>
                </el-col>
                <el-col :span="3" style="padding:5px;">
                    <el-button-group>
                        <el-button type="primary"
                                   size="small"
                                   icon="el-icon-top"
                                   @click="prevAnchor"
                        ></el-button>
                        <el-button type="primary"
                                   size="small"
                                   icon="el-icon-bottom"
                                   @click="nextAnchor"
                        ></el-button>
                    </el-button-group>
                </el-col>
                <el-col>
                    <el-table height="60vh"
                              size="small"
                              stripe
                              border
                              :data="tool.editor.header.all"
                              @selection-change="selectHeader"
                    >
                        <el-table-column type="selection" align="center" :selectable="headerSelectable"></el-table-column>
                        <el-table-column type="index" label="序号" align="center"></el-table-column>
                        <el-table-column label="名称" align="center">
                            <template slot-scope="scope">
                                <el-link :type="highLight(scope.row.field)"
                                         :underline="false"
                                         :id="scope.row.field"
                                >{{scope.row.field}}</el-link>
                            </template>
                        </el-table-column>
                        <el-table-column label="描述" align="center">
                            <template slot-scope="scope">
                                <el-link :type="highLight(scope.row.label)"
                                         :underline="false"
                                         :id="scope.row.label"
                                >{{scope.row.label}}</el-link>
                            </template>
                        </el-table-column>
                        <el-table-column label="类型" align="center">
                            <template slot-scope="scope">
                                {{getFieldType(scope.row.type)}}
                            </template>
                        </el-table-column>
                        <el-table-column label="关联对象"  align="center">
                            <div slot-scope="scope" v-if="scope.row.lookup">
                                {{scope.row.lookup.schemetable_name}}（{{scope.row.lookup.label}}）
                            </div>
                        </el-table-column>
                    </el-table>
                </el-col>
            </el-row>
            <el-table height="60vh"
                      size="small"
                      stripe
                      border
                      :data="tool.editor.data"
                      v-show="tool.editor.step=='data'"
            >
                <el-table-column type="index" label="序号" align="center" width="80">
                    <div slot="header">
                        序号
                        <el-link type="primary"
                                 class="el-icon-circle-plus-outline"
                                 :underline="false"
                                 @click="addRow(1);"
                        ></el-link>
                        <el-link slot="reference"
                                 type="primary"
                                 class="el-icon-circle-plus"
                                 :underline="false"
                                 @click="addRows"
                        ></el-link>
                    </div>
                    <template slot-scope="scope">
                        <div v-if="scope.row.id">{{scope.$index+1}}</div>
                        <el-link v-else :underline="false" type="primary" @click="removeRow(scope.$index);">删除</el-link>
                    </template>
                </el-table-column>
                <el-table-column v-for="(header,index) in tool.editor.header.select"
                                 :key="index"
                                 :label="header.label"
                                 align="center"
                                 :prop="header.field"
                                 :width="header.width"
                >
                    <template slot-scope="scope">
                        <el-input v-model="scope.row[header.field+'_name']"
                                  :name="header.field+'_name'"
                                  readonly
                                  size="small"
                                  clearable
                                  :placeholder="'选择'+header.label"
                                  v-if="isSelect(header)"
                        >
                            <el-button icon="el-icon-search"
                                       slot="append"
                                       @click="selectLookup(scope.$index,header);"
                            ></el-button>
                        </el-input>
                        <el-select v-model="scope.row[header.field]"
                                   size="small"
                                   :name="header.field"
                                   :placeholder="'选择'+header.label"
                                   v-else-if="isList(header)"
                        >
                            <el-option v-for="(option,idx) in header.options"
                                       :key="idx"
                                       :label="option.codevalue"
                                       :value="option.codevalue"
                            ></el-option>
                        </el-select>
                        <el-date-picker v-model="scope.row[header.field]"
                                        type="date"
                                        size="small"
                                        :name="header.field"
                                        clearable
                                        :placeholder="'选择'+header.label"
                                        v-else-if="isDate(header)"
                        >
                        </el-date-picker>
                        <el-date-picker v-model="scope.row[header.field]"
                                        type="datetime"
                                        size="small"
                                        :name="header.field"
                                        clearable
                                        :placeholder="'选择'+header.label"
                                        v-else-if="isDatetime(header)"
                        >
                        </el-date-picker>
                        <el-input v-model="scope.row[header.field]"
                                  size="small"
                                  :name="header.field"
                                  clearable
                                  :placeholder="'输入'+header.label"
                                  v-else
                        ></el-input>
                    </template>
                </el-table-column>
            </el-table>
            <span slot="footer" class="dialog-footer">
                <el-button type="danger" @click="editorShowHeader" size="small">选择表头</el-button>
                <el-button type="success" @click="editorShowData" size="small">编辑数据</el-button>
                <el-button type="primary"
                           :loading="tool.editor.step=='header'"
                           :diabled="tool.editor.step=='header'"
                           @click="saveData"
                           size="small"
                >保存数据</el-button>
            </span>
        </el-dialog>
        <el-dialog :title="tool.editor.current.title"
                   :visible.sync="tool.editor.current.show"
                   width="65%"
                   height="60vh"
                   top="5vh"
                   :destroy-on-close="true"
                   :close-on-click-modal="false"
                   :modal="true"
                   append-to-body
        >
            <el-row>
                <el-col :span="12" style="padding-bottom:5px;">
                    <el-popover placement="bottom-start"
                                width="800"
                                trigger="manual"
                                v-model="tool.editor.current.help.show"
                    >
                        <el-row :gutter="20">
                            <el-col :span="12" class="editor-help-label">
                                关联表字段（{{tool.editor.current.table}}）
                            </el-col>
                            <el-col :span="12" class="editor-help-label">
                                <el-row :gutter="20">
                                    <el-col :span="20" style="text-align: center;">
                                        数据表字段（{{tool.editor.table}}）
                                    </el-col>
                                    <el-col :span="4" style="text-align: right;">
                                        <i class="el-icon-circle-close editor-help-close"
                                           @click="editorHideHelp"
                                        ></i>
                                    </el-col>
                                </el-row>
                            </el-col>
                            <el-col :span="12"
                                    class="editor-help-fields"
                                    v-html="tool.editor.current.help.children"
                            ></el-col>
                            <el-col :span="12"
                                    class="editor-help-fields"
                                    v-html="tool.editor.current.help.parent"
                            ></el-col>
                        </el-row>
                        <el-input v-model="tool.editor.current.columns"
                                  slot="reference"
                                  @focus="editorShowHelp"
                        >
                            <template slot="prepend">select id,name,</template>
                        </el-input>
                    </el-popover>
                </el-col>
                <el-col :span="12" style="padding-bottom:5px;">
                    <el-input v-model="tool.editor.current.where">
                        <template slot="prepend">
                            from {{tool.editor.current.table}} where
                        </template>
                        <template slot="append">
                            <el-button icon="el-icon-search" @click="queryLookup"></el-button>
                        </template>
                    </el-input>
                </el-col>
                <el-col>
                    <el-table height="60vh"
                              size="small"
                              stripe
                              border
                              :data="tool.editor.current.list"
                              @row-click="setLookup"
                    >
                        <el-table-column type="index" label="序号" align="center"></el-table-column>
                        <el-table-column v-for="(header,index) in tool.editor.current.headers"
                                         :key="index"
                                         :label="header"
                                         :prop="header"
                                         align="center"
                        >
                        </el-table-column>
                    </el-table>
                </el-col>
            </el-row>
        </el-dialog>
        <el-dialog title="管理员权限验证"
                   :visible.sync="tool.editor.admin.show"
                   :destroy-on-close="true"
                   :close-on-click-modal="false"
                   :modal="true"
                   width="30vw"
                   append-to-body
        >
            <el-row>
                <el-col>
                    <el-input placeholder="输入管理员账号" v-model="tool.editor.admin.username">
                        <i slot="prepend" title="输入管理员账号" class="el-icon-user"></i>
                    </el-input>
                </el-col>
                <el-col style="padding-left:1em;">
                    <el-link :underline="false" type="danger">{{tool.editor.admin.userErr}}</el-link>
                </el-col>
                <el-col>
                    <el-input placeholder="输入管理员密码" v-model="tool.editor.admin.password">
                        <i slot="prepend" title="输入管理员密码" class="el-icon-key"></i>
                    </el-input>
                </el-col>
                <el-col style="padding-left:1em;">
                    <el-link :underline="false" type="danger">{{tool.editor.admin.pwdErr}}</el-link>
                </el-col>
            </el-row>
            <span slot="footer" class="dialog-footer">
                <el-button @click="tool.editor.admin.show=false" size="small">取消</el-button>
                <el-button type="primary" @click="adminValidate" size="small">验证</el-button>
            </span>
        </el-dialog>
        <el-dialog title="查看全部内容"
                   :visible.sync="tool.sql.more.show"
                   :destroy-on-close="true"
                   :close-on-click-modal="true"
                   :modal="true"
                   width="80vw"
                   top="5vh"
                   append-to-body
        >
            <div v-html="tool.sql.more.html" style="height:70vh;overflow: auto;"></div>
        </el-dialog>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";

    export default {
        name: "sqlTool32025",
        components: {},
        props: {
            elePropObj: {
                type: Object,
                default: () => ({username:"lijun1@cloudcc.com",password:"cloudcc2022"}),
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
                showLog:true,
                tool:{
                    loading:false,
                    db:null,
                    users:[
                        {
                            username:"demo@xiazhi.co",
                            password:"demo@2021",
                        },
                        {
                            username:"lijun1@cloudcc.com",
                            password:"cloudcc2022",
                        }
                    ],
                    sql:{
                        highlightEnabled:true,
                        validation:{
                            level:"info",
                            message:"",
                        },
                        expHistory:[],
                        code:"select now()",
                        header:{
                            id:"ID",
                            name:"名称"
                        },
                        tab:"result0",
                        res:[
                            {
                                sql:"select now()",
                                data:[],
                                header:{
                                    en:[],
                                    cn:[]
                                },
                                time:"1"
                            }
                        ],
                        history:[],
                        more:{
                            show:false,
                            html:"",
                        },
                        excel:{
                            types:[
                                {
                                    label:"导出当前页",
                                    value:"expCurrent",
                                    icon:"el-icon-document",
                                },
                                {
                                    label:"导出所有",
                                    value:"expAll",
                                    icon:"el-icon-collection",
                                },
                                {
                                    label:"导出所选",
                                    value:"expSelection",
                                    icon:"el-icon-document-checked",
                                },
                                {
                                    label:"修改数据",
                                    value:"editData",
                                    icon:"el-icon-edit",
                                },
                                {
                                    label:"删除数据",
                                    value:"delData",
                                    icon:"el-icon-delete",
                                },
                                {
                                    label:"恢复数据",
                                    value:"restoreData",
                                    icon:"el-icon-s-fold",
                                },
                                {
                                    label:"锁定数据",
                                    value:"lockData",
                                    icon:"el-icon-lock",
                                },
                                {
                                    label:"解锁数据",
                                    value:"unlockData",
                                    icon:"el-icon-unlock",
                                },
                            ],
                            type:""
                        },
                    },
                    script:{
                        help:{
                            show:false,
                            header:[
                                {
                                    label:"类型",
                                    field:"type",
                                },
                                {
                                    label:"名称",
                                    field:"name",
                                },
                                {
                                    label:"方法链",
                                    field:"method",
                                },
                                {
                                    label:"说明",
                                    field:"param",
                                },
                                {
                                    label:"返回结果",
                                    field:"result",
                                },
                            ],
                            list:[
                                {
                                    type: "查询数据",
                                    name: "查询单个",
                                    method: `select("*").from("student").where("1=1 limit 1").one();`,
                                    param:"调用one()返回一个对象",
                                    result: "一个对象",
                                    keyword:"select",
                                },
                                {
                                    type:"查询数据",
                                    name:"查询多个",
                                    method:`select("*").from("student").where("1=1 limit 100").list();`,
                                    param:"调用list()返回多个对象",
                                    result:"对象数组",
                                    keyword:"select",
                                },
                                {
                                    type:"新增数据",
                                    name:"新增一个或多个",
                                    method:`insertInto("student").values([{name:"abc"}]);`,
                                    param:"values()参数传对象数组",
                                    result:"{result:true,returnInfo:'',data:{ids:[{id:'001'}]}}，成功给数组中的对象赋上id",
                                    keyword:"insert",
                                },
                                {
                                    type:"删除数据",
                                    name:"根据带条件的sql删除",
                                    method:`deleteFrom("student").where("name='abc'");`,
                                    param:"where()参数不能为空或全空格",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"delete",
                                },
                                {
                                    type:"删除数据",
                                    name:"根据id删除一个或多个",
                                    method:`deleteFrom("student").ids("id01","id02","id03");`,
                                    param:"ids()可传多个id",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"delete",
                                },
                                {
                                    type:"修改数据",
                                    name:"根据where条件修改",
                                    method:`update("student").set("age=18").where("id='abc'");`,
                                    param:"where()条件不能为空或全空格",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"update",
                                },
                                {
                                    type:"修改数据",
                                    name:"根据id修改",
                                    method:`update("student").set([{age:18},{age:20}]).where(["id01","id02"]).lt(true);`,
                                    param:"set()里传要修改的对象数组，where()里传id数组，对象数组长度要与id数组长度一致；" +
                                        "如果数组对象有id，忽略where()，where()也可以无参。" +
                                        "lt(true)是否忽略触发器，true忽略，不传或false不忽略。",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"update",
                                },
                                {
                                    type:"对比数据",
                                    name:"查询对比",
                                    method:`compare("name,age,sex").from("student","teacher").where("age>10","age>30");`,
                                    param:"compare()里传要比较的字段",
                                    result:"以对比表格形式展示",
                                    keyword:"compare",
                                },
                                {
                                    type:"日志输出",
                                    name:"日志/结果自定义显示",
                                    method:`log("<h1>Hello Fenger !</h1>",true);`,
                                    param:"参数1可传html字段串，参数2是否覆盖，false则追加显示。",
                                    result:"以html效果展示",
                                    keyword:"log",
                                }
                            ],
                            all:[
                                {
                                    type: "查询数据",
                                    name: "查询单个",
                                    method: `select("*").from("student").where("1=1 limit 1").one();`,
                                    param:"调用one()返回一个对象",
                                    result: "一个对象",
                                    keyword:"select",
                                },
                                {
                                    type:"查询数据",
                                    name:"查询多个",
                                    method:`select("*").from("student").where("1=1 limit 100").list();`,
                                    param:"调用list()返回多个对象",
                                    result:"对象数组",
                                    keyword:"select",
                                },
                                {
                                    type:"新增数据",
                                    name:"新增一个或多个",
                                    method:`insertInto("student").values([{name:"abc"}]);`,
                                    param:"values()参数传对象数组",
                                    result:"{result:true,returnInfo:'',data:{ids:[{id:'001'}]}}，成功给数组中的对象赋上id",
                                    keyword:"insert",
                                },
                                {
                                    type:"删除数据",
                                    name:"根据带条件的sql删除",
                                    method:`deleteFrom("student").where("name='abc'");`,
                                    param:"where()参数不能为空或全空格",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"delete",
                                },
                                {
                                    type:"删除数据",
                                    name:"根据id删除一个或多个",
                                    method:`deleteFrom("student").ids("id01","id02","id03");`,
                                    param:"ids()可传多个id",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"delete",
                                },
                                {
                                    type:"修改数据",
                                    name:"根据where条件修改",
                                    method:`update("student").set("age=18").where("id='abc'");`,
                                    param:"where()条件不能为空或全空格",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"update",
                                },
                                {
                                    type:"修改数据",
                                    name:"根据id修改",
                                    method:`update("student").set([{age:18},{age:20}]).where(["id01","id02"]).lt(true);`,
                                    param:"set()里传要修改的对象数组，where()里传id数组，对象数组长度要与id数组长度一致；" +
                                        "如果数组对象有id，忽略where()，where()也可以无参。" +
                                        "lt(true)是否忽略触发器，true忽略，不传或false不忽略。",
                                    result:"{result:true,returnInfo:'',data:[]}",
                                    keyword:"update",
                                },
                                {
                                    type:"对比数据",
                                    name:"查询对比",
                                    method:`compare("name,age,sex").from("student","teacher").where("age>10","age>30");`,
                                    param:"compare()里传要比较的字段",
                                    result:"以对比表格形式展示",
                                    keyword:"compare",
                                },
                                {
                                    type:"日志输出",
                                    name:"日志/结果自定义显示",
                                    method:`log("<h1>hello</h1>",true);`,
                                    param:"参数1可传html字段串，参数2是否覆盖，false则追加显示。",
                                    result:"以html效果展示",
                                    keyword:"log",
                                }
                            ],
                        },
                        code:"",
                        result:[],
                        titles:[
                            {
                                field:"field",
                                text:"字段"
                            }
                        ],
                        html:"<h3>调用log(html,over);这里可以显示执行结果。</h3>",
                        placeholder:"输入【起始方法名】关键词或鼠标放到关键词后面或选中关键词使用说明随之相应提示，" +
                            "例如输入：select、insert、update、delete、compare、log。",
                        history:[],
                    },
                    excel:{
                        tab:"impHeader",
                        html:"tableHtml",
                        table:{
                            label:"某对象",
                        },
                        headers:{
                            all:[],
                            select:[],
                        },
                        percent:{
                            value:0,
                            text:"",
                        },
                    },
                    tables:{
                        type:["标准对象","自定义对象"],
                        options:[
                            {
                                label:"全部",
                                value:"true",
                            },
                            {
                                label:"标准对象",
                                value:"item.iscustom==0&&!item.schemetable_name.startsWith('tp_sys_')",
                            },
                            {
                                label:"自定义对象",
                                value:"item.iscustom==1&&!item.schemetable_name.startsWith('tp_sys_')",
                            },
                            {
                                label:"系统对象",
                                value:"item.schemetable_name.startsWith('tp_sys_')",
                            }
                        ],
                        option:"true",
                        filter:"",
                        total:0,
                        page:{
                            size:11,
                            current:1
                        },
                        src:[],
                        res:[],
                        current:{},
                        menu:{
                            show:false,
                            x:10,
                            y:10
                        }
                    },
                    fields:{
                        keyword:"",
                        collapse:["fields"],
                        title:"",
                        table:"",
                        loading:false,
                        total:0,
                        hasMore:true,
                        loadingMore:false,
                        page:{
                            size:30,
                            current:1,
                        },
                        tables:{},
                        source:{},
                        his:"",
                        history:{},
                    },
                    editor:{
                        show:false,
                        title:"新增数据",
                        header:{
                            keyword:"",
                            anchors:[],
                            an:-1,
                            all:[],
                            select:[],
                        },
                        data:[],
                        step:"header",
                        table:"",
                        current:{
                            index:-1,
                            id:"",
                            name:"",
                            show:false,
                            title:"",
                            columns:"",
                            table:"",
                            where:"1=1 limit 100",
                            headers:[],
                            list:[],
                            help:{
                                show:false,
                                parent:"",
                                children:"<i class='el-icon-loading'></i>",
                            },
                        },
                        r:-1,
                        admin:{
                            show:false,
                            username:"",
                            userErr:"",
                            password:"",
                            pwdErr:"",
                            action:"",
                        },
                        del:{
                            ids:[],
                            table:"",
                        },
                        is:{
                           ids:[],
                           table:"",
                        }
                    }
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "component-sqltool3",
                    // 按钮
                    compName: "SQL工具v3（带校验/复制/折叠字段）",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "基于sqlTool2优化：SQL校验提示、复制id/名称、字段折叠展示",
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
                    username:"lijun1@cloudcc.com",
                    password:"cloudcc2022",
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
                    username: {
                        lable: "账号",
                        type: "input",
                    },
                    password: {
                        lable: "密码",
                        type: "input",
                    },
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
            };
        },
        computed: {
            //计算属性 类似于data概念
            sqlHighlightHtml() {
                try {
                    if (!this.tool || !this.tool.sql) {
                        return "";
                    }
                    if (this.tool.sql.highlightEnabled === false) {
                        return this.escapeHtml(this.tool.sql.code || "");
                    }
                    return this.renderSqlHighlight(this.tool.sql.code || "");
                } catch (e) {
                    return this.escapeHtml((this.tool && this.tool.sql && this.tool.sql.code) ? this.tool.sql.code : "");
                }
            },
        },
        watch: {
            //监控data中的数据变化
            "elePropObj":{
                handler(newObj,oldObj){
                    this.myconsole().log("elePropObj",newObj,oldObj);
                },
                immediate:true,
                deep:true
            }
        },
        created() {
            this.$Components.set(this.elePropObj.id, this);
            if (this.$Components.get("editMode") == "edit") {
                // 编辑模式不触发
                return;
            }
            let myCreated = this.safeEvalFn(
                this.eleEventObj && this.eleEventObj.myCreated,
                "myCreated"
            );
            myCreated(this);
            this.createdInit();
        },
        mounted() {
            if (this.$Components.get("editMode") == "edit") {
                // 编辑模式不触发
                return;
            }
            let myMounted = this.safeEvalFn(
                this.eleEventObj && this.eleEventObj.myMounted,
                "myMounted"
            );
            myMounted(this);
            this.mountedInit();
        },
        destroyed() {
            let myDestroyed = this.safeEvalFn(
                this.eleEventObj && this.eleEventObj.myDestroyed,
                "myDestroyed"
            );
            myDestroyed(this);
        },
        methods: {
            safeEvalFn(code, name) {
                let emptyFn = function () {
                    return null;
                };
                if (code === undefined || code === null) {
                    return emptyFn;
                }
                let str = (code + "").trim();
                if (!str) {
                    return emptyFn;
                }
                try {
                    let fn = eval("(false || " + str + ")");
                    if (typeof fn === "function") {
                        return fn;
                    }
                } catch (e) {
                    try {
                        this.warnMsg(
                            (name || "script") + " 脚本解析失败：" + (e && e.message ? e.message : e)
                        );
                    } catch (ignore) {
                        // ignore
                    }
                }
                return emptyFn;
            },
            syncSqlScroll() {
                try {
                    let ta = this.$refs.sqlTa;
                    let code = this.$refs.sqlHlCode;
                    if (!ta || !code) {
                        return;
                    }
                    let x = -(ta.scrollLeft || 0);
                    let y = -(ta.scrollTop || 0);
                    code.style.transform = `translate3d(${x}px, ${y}px, 0)`;
                } catch (e) {
                    // ignore
                }
            },
            escapeHtml(text) {
                let str = text === undefined || text === null ? "" : (text + "");
                return str
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;");
            },
            renderSqlHighlight(code) {
                // 规范化换行：避免 \r 造成高亮层与 textarea 行数不一致
                let text = (code === undefined || code === null) ? "" : (code + "");
                text = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
                if (!text) {
                    return "";
                }
                let kw = new Set([
                    "select","from","where","join","left","right","inner","outer","full","cross","on",
                    "group","by","order","having","limit","offset","insert","into","values","update","set",
                    "delete","create","alter","drop","distinct","union","all","as","and","or","not","null",
                    "is","in","exists","like","between","case","when","then","else","end","with","desc","asc",
                    "count","sum","avg","min","max"
                ]);

                let out = "";
                let i = 0;
                let n = text.length;
                while (i < n) {
                    let ch = text[i];

                    // 行注释 -- ...\n
                    if (ch === "-" && i + 1 < n && text[i + 1] === "-") {
                        let start = i;
                        i += 2;
                        while (i < n && text[i] !== "\n") {
                            i++;
                        }
                        let seg = text.slice(start, i);
                        out += '<span class="sqlCom">' + this.escapeHtml(seg) + '</span>';
                        continue;
                    }

                    // 块注释 /* ... */
                    if (ch === "/" && i + 1 < n && text[i + 1] === "*") {
                        let start = i;
                        i += 2;
                        while (i < n) {
                            if (text[i] === "*" && i + 1 < n && text[i + 1] === "/") {
                                i += 2;
                                break;
                            }
                            i++;
                        }
                        let seg = text.slice(start, i);
                        out += '<span class="sqlCom">' + this.escapeHtml(seg) + '</span>';
                        continue;
                    }

                    // 字符串 '...'
                    if (ch === "'") {
                        let start = i;
                        i++;
                        while (i < n) {
                            if (text[i] === "'") {
                                if (i + 1 < n && text[i + 1] === "'") {
                                    i += 2;
                                    continue;
                                }
                                i++;
                                break;
                            }
                            i++;
                        }
                        let seg = text.slice(start, i);
                        out += '<span class="sqlStr">' + this.escapeHtml(seg) + '</span>';
                        continue;
                    }

                    // 数字（简单）
                    if ((ch >= "0" && ch <= "9") || (ch === "." && i + 1 < n && text[i + 1] >= "0" && text[i + 1] <= "9")) {
                        let start = i;
                        i++;
                        while (i < n) {
                            let c = text[i];
                            if ((c >= "0" && c <= "9") || c === ".") {
                                i++;
                                continue;
                            }
                            break;
                        }
                        let seg = text.slice(start, i);
                        out += '<span class="sqlNum">' + this.escapeHtml(seg) + '</span>';
                        continue;
                    }

                    // 单词（关键字）
                    let isWordStart = (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || ch === "_";
                    if (isWordStart) {
                        let start = i;
                        i++;
                        while (i < n) {
                            let c = text[i];
                            let isWord = (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || (c >= "0" && c <= "9") || c === "_";
                            if (!isWord) {
                                break;
                            }
                            i++;
                        }
                        let word = text.slice(start, i);
                        let lower = word.toLowerCase();
                        if (kw.has(lower)) {
                            out += '<span class="sqlKw">' + this.escapeHtml(word) + '</span>';
                        } else {
                            out += this.escapeHtml(word);
                        }
                        continue;
                    }

                    out += this.escapeHtml(ch);
                    i++;
                }
                // 追加一个哨兵换行，保证最后空行/末尾光标对齐
                return out + "\n";
            },
            sqlCodeInput(){
                this.tool.sql.validation=this.validateSql(this.tool.sql.code);
                this.$nextTick(() => {
                    this.syncSqlScroll();
                });
            },
            validateSql(code){
                let text=(code||"").trim();
                if(!text){
                    return {level:"info",message:"请输入SQL语句"};
                }
                // 选区执行时，这里只做整体提示；真正执行前会再次对选中SQL校验
                let lower=text.toLowerCase();
                let okStart=lower.startsWith("select ")||lower.startsWith("update ")||lower.startsWith("insert ")||lower.startsWith("delete ")||lower.startsWith("with ")||lower.startsWith("desc ");
                if(!okStart){
                    return {level:"warning",message:"SQL建议以 select/update/insert/delete/with/desc 开头（当前仅做提示，不拦截）"};
                }
                // 括号校验
                let stack=0;
                for(let ch of text){
                    if(ch=="(") stack++;
                    if(ch==")") stack--;
                    if(stack<0){
                        return {level:"error",message:"括号不匹配：出现了多余的 )"};
                    }
                }
                if(stack!==0){
                    return {level:"error",message:"括号不匹配：请检查 ( )"};
                }
                // 单引号数量简单校验（不完全解析，仅提示）
                let quoteCount=0;
                for(let i=0;i<text.length;i++){
                    if(text[i]=="'"){
                        // 跳过转义 ''
                        if(i+1<text.length && text[i+1]=="'"){
                            i++;
                            continue;
                        }
                        quoteCount++;
                    }
                }
                if(quoteCount%2!==0){
                    return {level:"error",message:"单引号不成对：请检查 '...'"};
                }
                // update/delete 提示 where
                if(lower.startsWith("update ")||lower.startsWith("delete ")){
                    if(lower.indexOf(" where ")==-1){
                        return {level:"warning",message:"检测到 update/delete 但没有 where：请确认不是全表操作（仅提示）"};
                    }
                }
                return {level:"success",message:"SQL基本校验通过"};
            },
            copyText(text){
                let t=(text===undefined||text===null)?"":(text+"");
                try{
                    if(navigator && navigator.clipboard && navigator.clipboard.writeText){
                        navigator.clipboard.writeText(t);
                    }else{
                        let el=document.createElement('textarea');
                        el.value=t;
                        el.style.position='fixed';
                        el.style.left='-9999px';
                        document.body.appendChild(el);
                        el.select();
                        document.execCommand('copy');
                        document.body.removeChild(el);
                    }
                    this.successMsg("已复制："+t);
                }catch(e){
                    this.warnMsg("复制失败："+e);
                }
            },
            copyRow(row,field){
                this.copyText(row?row[field]:"");
            },
            stringifySqlExecData(data){
                if(data===undefined||data===null){
                    return "";
                }
                try{
                    return JSON.stringify(data);
                }catch(e){
                    return data+"";
                }
            },
            getSqlExecErrorMessage(q, err){
                let msgs=[];
                let push=(val)=>{
                    if(val===undefined||val===null){
                        return;
                    }
                    let text=(val+"").trim();
                    if(!text){
                        return;
                    }
                    if(msgs.indexOf(text)===-1){
                        msgs.push(text);
                    }
                };
                if(err){
                    push(err.message||err);
                    push(err.stackTrace);
                }
                if(q){
                    push(q.error);
                    let result=q.result;
                    if(result){
                        push(result.returnInfo);
                        push(result.message);
                        push(result.msg);
                        push(result.error);
                        push(result.stackTrace);
                        if(result.data){
                            push(result.data.returnInfo);
                            push(result.data.message);
                            push(result.data.msg);
                            push(result.data.error);
                            push(result.data.stackTrace);
                        }
                    }
                }
                push(fco.message);
                if(msgs.length===0){
                    return "执行失败，未获取到后台详细错误";
                }
                return msgs.join(" | ");
            },
            myMouseover() {
                let mouseoverEvent = this.safeEvalFn(
                    this.eleEventObj && this.eleEventObj.myMouseover,
                    "myMouseover"
                );
                mouseoverEvent(this);
            },
            returnBodyHandle(res) {
                let self = this;
                let getReturnBody = this.safeEvalFn(
                    this.elePropObj && this.elePropObj.returnBody,
                    "returnBody"
                );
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
                let test = this.safeEvalFn(
                    this.elePropObj && this.elePropObj.functionContent,
                    "functionContent"
                );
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
            createdInit(){
                fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
                if(fus.isLocal()){
                    this.tool.editor.admin.username=this.elePropObj.username;
                    this.tool.editor.admin.password="";//this.elePropObj.password;
                }
                this.loadHistory();
                this.loadSqlHistory();
                this.listTables();
            },
            mountedInit(){
                this.testPaste();
                this.scriptEventListener();
                this.sqlCodeInput();
                this.executeSql();
            },
            changeFcs(){
                let open=fco.open();
                return {
                    cqlQuery(table,sql){
                        return open.select().from(table).sql(sql);
                    },
                    cqlQueryPage(table,str,current,size){
                        let sql=`select * from (${str}) as fenger limit ${(current-1)*size},${size}`;
                        return open.select().from(table).sql(sql);
                    },
                    cqlQueryCount(table,str){
                        let sql=`select count(*) as total from (${str}) as fenger`;
                        open.select().from(table).sql(sql);
                        let one=fco.getOne();
                        if(one==null){
                            return 0;
                        }
                        return one.total;
                    },
                    cqlQueryOne(table,sql){
                        open.select().from(table).sql(sql);
                        return fco.getOne();
                    },
                    insert(table,list){
                        return open.insert(table).values(list).execute();
                    },
                    update(table,list){
                        return open.update(table).set().list(list).execute();
                    },
                    updateLt(table,list){
                        return open.update(table).set().list(list).execute(true);
                    },
                    delete(table,ids){
                        return open.delete(table).ids(ids).execute();
                    },
                };
            },
            selectCount(){
               let sql=this.tool.sql;
               if(sql.startsWith("select")){
                   return `select count(*) as total from (${sql}) as counttable`;
               }
               return "";
            },
            extractCqlList(res){
                // 兼容：可能返回 list、或 CloudCC 标准 openCall 包装结构
                if(Array.isArray(res)){
                    return res;
                }
                let data=res;
                if(res && res.data){
                    data=res.data;
                }
                if(data && data.data && Array.isArray(data.data.list)){
                    return data.data.list;
                }
                if(data && Array.isArray(data.list)){
                    return data.list;
                }
                if(data && Array.isArray(data.data)){
                    return data.data;
                }
                return [];
            },
            async cqlQueryAsync(objectApiName, sql){
                // 使用 fccopen 的 async openCall（XMLHttpRequest async=true），避免阻塞 UI
                let res = await fco.callJava()
                    .class("CCServiceUtils")
                    .method("cqlQuery")
                    .params()
                    .string(objectApiName, sql)
                    .send(true);
                return this.extractCqlList(res);
            },
            listTables(){
                let sql=`select id,schemetable_name,label,iscustom,prefix from TP_SYS_OBJECT where is_deleted=0 order by iscustom desc,createdate desc`;
                let arr=[];
                try{
                    arr=fco.open().select().from("TP_SYS_OBJECT").sql(sql);
                }catch(e){
                    this.warnMsg("加载对象失败：接口返回异常（可能未登录/无权限/接口404）。"+(e&&e.message?e.message:e));
                    this.tool.tables.src=[];
                    this.tool.tables.res=[];
                    return;
                }
                let type=this.tool.tables.type;
                for(let item of arr){
                    item.type=type[item.iscustom*1];
                }
                this.tool.tables.src=arr;
                this.tool.tables.filter="";
                this.restoreImpExcelData();
                this.changeTables();
            },

            normalizeFieldKeywords(){
                let raw=(this.tool && this.tool.fields && this.tool.fields.keyword) ? (this.tool.fields.keyword+"") : "";
                raw=raw.trim();
                if(!raw){
                    return [];
                }
                let kws=raw.split(",").map(s=>(s||"").trim()).filter(Boolean);
                return kws.slice(0,10);
            },
            escapeSqlLikeValue(val){
                return (val===undefined||val===null)?"":(val+"").replace(/'/g,"''");
            },
            buildFieldKeywordWhere(){
                let kws=this.normalizeFieldKeywords();
                if(!kws.length){
                    return "";
                }
                let parts=[];
                for(let kw of kws){
                    let v=this.escapeSqlLikeValue(kw);
                    parts.push(`(t1.schemefield_name like '%${v}%' or t2.label_name like '%${v}%')`);
                }
                return " and ("+parts.join(" or ")+")";
            },

            async listFields(page){
                page = page || 1;
                let currentObj = this.tool.tables.current || {};
                let id = currentObj.id;
                let table = currentObj.schemetableName;
                if(!id || !table){
                    return;
                }

                let size = (this.tool.fields.page && this.tool.fields.page.size) ? this.tool.fields.page.size : 30;
                let kwWhere=this.buildFieldKeywordWhere();
                if(page==1){
                    this.tool.fields.page.current=1;
                    this.tool.fields.total=0;
                    this.tool.fields.hasMore=true;
                    this.tool.fields.loading=true;
                    this.tool.fields.loadingMore=false;
                    this.tool.fields.tables[table]=[];
                    this.tool.fields.source[table]=[];
                }else{
                    this.tool.fields.loadingMore=true;
                }

                try{
                    if(page==1){
                        try{
                            let countSql =
                                "select count(*) as total from TP_SYS_SCHEMETABLE t1,tp_sys_multi_lang t2 " +
                                " where t1.SCHEMETABLE_ID='" + id + "' " +
                                " and t2.relation_id=t1.id and t2.type='field' and country='zh'";
                            countSql += kwWhere;
                            let totalList = await this.cqlQueryAsync("TP_SYS_SCHEMETABLE", countSql);
                            this.tool.fields.total = totalList && totalList[0] ? (totalList[0].total*1 || 0) : 0;
                        }catch(e){
                            this.myconsole().warn("listFields.total",e);
                            this.tool.fields.total=0;
                        }
                    }

                    let offset=(page-1)*size;
                    let sql=
                        "select t1.iscustom,t1.schemefield_length,t1.schemefield_name,t1.schemefield_type,t2.label_name,t1.lookup_obj,t2.relation_id from  " +
                        " TP_SYS_SCHEMETABLE t1,tp_sys_multi_lang t2  where t1.SCHEMETABLE_ID  = '" + id + "' " +
                        " and t2.relation_id = t1.id and t2.type='field' and country='zh' " +
                        kwWhere +
                        " order by t1.schemefield_name<>'id',t1.schemefield_name<>'name',t1.iscustom<>1,t1.createdate" +
                        ` limit ${offset},${size}`;

                    let list = await this.cqlQueryAsync("TP_SYS_SCHEMETABLE", sql);

                    // 批量查询 lookup 对象（避免逐条请求）
                    let lookupIds=[];
                    for(let item of list){
                        if(item.lookupObj){
                            lookupIds.push(item.lookupObj);
                        }
                    }
                    let lookupMap={};
                    if(lookupIds.length>0){
                        let uniq=[];
                        let seen={};
                        for(let lid of lookupIds){
                            if(!seen[lid]){
                                seen[lid]=true;
                                uniq.push(lid);
                            }
                        }
                        let inStr = "'"+uniq.join("','")+"'";
                        let lookupSql = `select id,schemetable_name,label from TP_SYS_OBJECT where id in (${inStr})`;
                        let lookupList = await this.cqlQueryAsync("TP_SYS_OBJECT", lookupSql);
                        for(let one of lookupList){
                            lookupMap[one.id]=one;
                        }
                    }
                    for(let item of list){
                        if(item.lookupObj && lookupMap[item.lookupObj]){
                            item.lookup=lookupMap[item.lookupObj];
                        }
                    }

                    // 追加到缓存
                    let src = this.tool.fields.source[table] || [];
                    src = src.concat(list);
                    this.$set(this.tool.fields.source, table, src);

                    // 是否还有更多
                    if(this.tool.fields.total>0){
                        this.tool.fields.hasMore = src.length < this.tool.fields.total;
                    }else{
                        this.tool.fields.hasMore = list.length == size;
                    }

                    // 刷新展示：关键字过滤已在 SQL 层处理，这里直接展示已加载数据
                    this.$set(this.tool.fields.tables, table, src);
                }catch(e){
                    this.warnMsg("加载字段失败：接口返回异常（可能未登录/无权限/接口404）。"+(e&&e.message?e.message:e));
                }finally{
                    this.tool.fields.loading=false;
                    this.tool.fields.loadingMore=false;
                }
            },
            async loadMoreFields(){
                if(!this.tool.fields.hasMore || this.tool.fields.loadingMore){
                    return;
                }
                this.tool.fields.page.current = (this.tool.fields.page.current||1) + 1;
                await this.listFields(this.tool.fields.page.current);
            },
            changeTables(){
                let option=this.tool.tables.option;
                let list=this.tool.tables.src;
                this.tool.tables.res=[];
                for(let item of list){
                    this.myconsole().log("changeTables",eval(option));
                    if(eval(option)){
                        this.tool.tables.res.push({...item});
                    }
                }
            },
            inputFilter(){
                let filter=this.tool.tables.filter;
                let src=this.tool.tables.src;
                let res=[];
                for(let table of src){
                    for(let f in table){
                        if(table[f]){
                            let lower1=table[f].toLowerCase();
                            let lower2=filter.toLowerCase();
                            if(lower1.indexOf(lower2)>-1){
                                res.push(table);
                                break;
                            }
                        }
                    }
                }
                this.myconsole().log("filter.tables",JSON.stringify(res));
                this.tool.tables.res=res;
            },
            executeSql(){
                // 执行前先做一次校验提示（选中执行会在下面取子串后再校验）
                this.tool.sql.validation=this.validateSql(this.tool.sql.code);
                if(this.tool.sql.validation.level=="error"){
                    this.warnMsg(this.tool.sql.validation.message);
                    return;
                }
                let fcs=this.changeFcs();
                let isField={is_deleted:"是否删除",isDeleted:"是否删除",is_locked:"是否锁定",isLocked:"是否锁定"};
                let format=(val)=>{
                    return val;
                };
                let dateFormat=(val)=>{
                    return fus.date(val).format();
                };

                let execute=(res)=>{
                    let start=new Date().getTime();
                    try{
                        if(this.isQuery(res.sql)){
                            let tw=this.getTableAndWhere(res.sql);
                            let apiName=tw.table||"obj";
                            this.myconsole().log("executeSql.table",apiName);
                            let list=fcs.cqlQueryPage(apiName,res.sql,res.current,res.size,true);
                            res.total=fcs.cqlQueryCount(apiName,res.sql,true);
                            res.width={};
                            res.format={CCObjectAPI:format};
                            if(list.length==0){
                                res.error=fco.message;
                            }
                            let columns=this.getTableColumns(apiName);
                            if(list.length>0){
                                let obj=list[0];
                                this.myconsole().log("first data",obj);
                                for(let col of columns){
                                    if(obj[col.field]===undefined){
                                        continue;
                                    }
                                    res.header[col.field]=col.label;
                                    res.format[col.field]=format;
                                    if(col.type=="D"||col.type=="F"){
                                        res.format[col.field]=dateFormat;
                                    }
                                }
                                this.myconsole().log("res.format1",res.format);
                                for(let f in obj){
                                    if(f=="CCObjectAPI"){
                                        continue;
                                    }
                                    if(!res.header[f]){
                                        res.header[f]=f;
                                        if(f=="now()"){
                                            res.format[f]=dateFormat;
                                        }else{
                                            res.format[f]=format;
                                        }
                                    }
                                    if(isField[f]){
                                        res.width[f]=200;
                                        res.header[f]=isField[f];
                                        res.format[f]=format;
                                    }
                                }
                                this.myconsole().log("res.format2",res.format);
                                this.myconsole().log("have data",res.header);
                            }else{
                                for(let col of columns){
                                    res.header[col.field]=col.label;
                                }
                                this.myconsole().log("no data",res.header);
                            }
                            res.data=list;
                        }else{
                            let q=fco.open2.query;
                            q.disUpdate=false;
                            let tw=this.getTableAndWhere(res.sql);
                            let execErr=null;
                            res.header={result:"返回结果",msg:"返回消息",data:"返回数据"};
                            res.format.result=format;
                            res.format.msg=format;
                            res.format.data=format;
                            try{
                                q.sql(res.sql).table(tw.table).key(tw.table).reset();
                                q.execute();
                            }catch(e){
                                execErr=e;
                            }
                            let backendMsg=this.getSqlExecErrorMessage(q,execErr);
                            res.data=[{
                                result:!!q.flag,
                                msg:q.flag?"执行成功":backendMsg,
                                data:this.stringifySqlExecData(q.result)
                            }];
                            if(q.flag){
                                if(res.sql.trim().toLowerCase().startsWith("update")){
                                    try{
                                        q.sql(`select * from ${tw.table} ${tw.where}`)
                                            .table(tw.table).key("update"+tw.table).reset();
                                        q.execute();
                                        if(q.result && q.result["update"+tw.table]){
                                            res.data[0].data=this.stringifySqlExecData(q.result["update"+tw.table].list);
                                        }
                                    }catch(e){
                                        let queryErr=this.getSqlExecErrorMessage(q,e);
                                        res.data[0].msg=`执行成功，但回查失败：${queryErr}`;
                                    }
                                }
                                res.error="执行成功";
                            }else{
                                res.error=backendMsg;
                            }
                        }
                    }catch(e){
                        let errMsg=this.getSqlExecErrorMessage(null,e);
                        res.header={result:"返回结果",msg:"返回消息",data:"返回数据"};
                        res.format.result=format;
                        res.format.msg=format;
                        res.format.data=format;
                        res.data=[{result:false,msg:errMsg,data:this.stringifySqlExecData(e)}];
                        res.error=errMsg;
                    }
                    res.time=new Date().getTime()-start;
                };
                this.tool.sql.res=[];
                let code=this.tool.sql.code;
                if(code==""){
                    this.warnMsg("请输入SQL语句！");
                    return ;
                }
                let sqlcode = this.$refs.sqlTa || document.querySelector("#sqlcode");
                let t0 = 0;
                let t1 = 0;
                if (sqlcode && sqlcode.selectionStart !== undefined && sqlcode.selectionEnd !== undefined) {
                    t0 = sqlcode.selectionStart;
                    t1 = sqlcode.selectionEnd;
                }
                if(t0!=t1){
                    code=code.substring(t0,t1);
                    let v=this.validateSql(code);
                    this.tool.sql.validation=v;
                    if(v.level=="error"){
                        this.warnMsg(v.message);
                        return;
                    }
                }
                let arr=code.split(";\n");
                this.myconsole().log("executeSql.arr",arr);
                for(let sql of arr){
                    let str=sql.trim();
                    if(str.length==0) {
                        continue;
                    }
                    if(str.endsWith(";")){
                        str=str.substring(0,str.length-1);
                    }
                    let res={sql:str,error:"",data:[],header:{},width:{},time:"-",size:200,current:1,total:0,selection:[],format:{}};
                    this.tool.sql.res.push(res);
                }
                let result=this.tool.sql.res;
                this.myconsole().log("executeSql.res.init",result);
                for(let res of result){
                    execute(res);
                    this.myconsole().log("executeSql.header",JSON.stringify(res.header));
                    this.myconsole().log("executeSql.format",res.format);
                }
                this.tool.sql.tab="result0";
                if(sqlcode && sqlcode.focus){
                    sqlcode.focus();
                }
                this.myconsole().log("executeSql.res",JSON.stringify(result));
            },
            showMore(html){
                this.tool.sql.more.show=true;
                this.tool.sql.more.html=html;
            },
            getQueryConfig(select){
                let fcs=this.changeFcs();
                let obj=this.getTableAndWhere(select);
                let table=obj.table;
                let column=obj.column;
                let id="";
                let tables=this.tool.tables.src;
                for(let b of tables){
                    if(b.schemetableName==table){
                        id=b.id;
                        break;
                    }
                }
                let cn=[];
                let en=[];
                if(id){
                    let inCols="";
                    if(column.indexOf("*")==-1){
                        let colArr=[];
                        let cols=column.split(",");
                        for(let col of cols){
                            let arr=col.split(".");
                            colArr.push(arr[arr.length-1]);
                        }
                        inCols=` and t1.schemefield_name in ('${colArr.join("','")}') `;
                    }
                    let sql=`select t1.schemefield_name as field,t2.label_name as label from
                        TP_SYS_SCHEMETABLE t1,tp_sys_multi_lang t2  where t1.SCHEMETABLE_ID  = '${id}'
                        and t2.relation_id = t1.id and t2.type='field' and country='zh' ${inCols}
                        order by t1.schemefield_name<>'id',t1.schemefield_name<>'name',t1.iscustom<>1,t1.createdate`;
                    let list=fcs.cqlQuery("TP_SYS_SCHEMETABLE",sql,1);

                    for(let item of list){
                        cn.push(item.label);
                        en.push(item.field);
                    }
                }
                this.myconsole().log("getQueryConfig",table,cn,en);
                return {table,en,cn};
            },
            isQuery(sql){
                let str=sql.trim().toLowerCase();
                return str.startsWith("select ")||str.startsWith("desc ");
            },
            getCurrentResIndex(){
                return this.tool.sql.tab.replace(/\D/g,"")*1;
            },
            queryCurrent(current){
                let fcs=this.changeFcs();
                current=current||1;
                let i=this.getCurrentResIndex();
                let res=this.tool.sql.res;
                res[i].current=current;
                let size=res[i].size;
                let sql=res[i].sql;
                let headers=this.getQueryConfig(sql);
                let apiName=headers.table||"obj";
                let list=fcs.cqlQueryPage(apiName,sql,current,size,true);
                res[i].data=list;
            },
            querySizeChange(size){
                let i=this.getCurrentResIndex();
                let res=this.tool.sql.res;
                res[i].size=size;
                this.queryCurrent(1);
            },
            selectable(row){
                if(row.id){
                    return true;
                }
                return false;
            },
            clearSql(){
                this.tool.sql.code="";
                this.sqlCodeInput();
            },
            saveSql(){
                let code=this.tool.sql.code;
                this.saveHistory("sql",code);
            },
            loadHistory(t){
                let cache=window.localStorage;
                let code=cache.getItem("sqltoolcode");
                if(code){
                    let data=JSON.parse(code);
                    if(t){
                        this.tool[t].history=data[t];
                    }else{
                        for(let type in data){
                            this.tool[type].history=data[type];
                        }
                    }
                }
            },
            saveHistory(type,code){
                let history=this.tool[type].history;
                let option={
                    closeOnClickModal:false,
                    inputValidator:(val)=>{
                        if(val==null||/^\s+$/.test(val)){
                            return "名称不能为空";
                        }
                        for(let item of history){
                            if(val==item.name){
                                return "名称已存在";
                            }
                        }
                        return true;
                    },
                };
                this.$prompt("输入要保存的名称：",option)
                    .then((res)=>{
                        let name=res.value;
                        let obj={name:name,code:code,type:type};
                        history.push(obj);
                        let cache=window.localStorage;
                        let codes=cache.getItem("sqltoolcode");
                        let data={};
                        if(codes){
                            data=JSON.parse(codes);
                        }
                        data[type]=history;
                        this.myconsole().log("saveHistory",type,code,codes,history);
                        cache.setItem("sqltoolcode",JSON.stringify(data));
                    })
                    .catch(()=>{});
            },
            delHistory(item,type){
                this.$confirm(`确定删除缓存【${item.name}】？`).then(()=>{
                    let cache=window.localStorage;
                    let code=cache.getItem("sqltoolcode");
                    let data={};
                    if(code){
                        data=JSON.parse(code);
                    }
                    let history=[];
                    let list=this.tool[type].history;
                    for(let obj of list){
                        if(item.name!=obj.name){
                            history.push({...item});
                        }
                    }
                    data[type]=history;
                    cache.setItem("sqltoolcode",JSON.stringify(data));
                    this.loadHistory(type);
                }).catch(()=>{
                    this.loadHistory(type);
                });
            },
            selectData(arr,i){
                let selection=[];
                for(let item of arr){
                    selection.push({...item});
                }
                this.tool.sql.res[i].selection=selection;
                this.myconsole().log("selectData",i,arr);
            },
            addItem(i){
                this.myconsole().log("addItem",i,this.tool.sql.res[i]);
                let obj=this.tool.sql.res[i].data[0];
                let item={...obj};
                for(let f in item){
                    item[f]="";
                }
                item.isAddData=true;
                this.tool.sql.res[i].data.push(item);
            },
            doData(i,type){
                this.myconsole().log("doData",type,i);
                if(type=="delData"){
                    this.delData(i);
                }else if(type=="editData"){
                    this.editData(i);
                }else if(type.startsWith("exp")){
                    this.expData(i,type);
                }else{
                    this.updateIsValue(i,type);
                }
                this.tool.sql.excel.type="1";
            },
            updateIsValue(i,type){
                let arr=this.tool.sql.res[i].selection;
                this.myconsole().log(type,i,arr);
                if(arr.length>0){
                    let ids=[];
                    let table="";
                    for(let item of arr){
                        table=item.CCObjectAPI;
                        if(!item.id){
                            this.warnMsg("所选数据没有查出ID字段");
                            return false;
                        }
                        if(type=="restoreData"){
                            if(!item.is_deleted){
                                this.warnMsg("所选数据没有查出is_deleted字段");
                                return false;
                            }
                        }else{
                            if(item.is_locked===undefined){
                                this.warnMsg("所选数据没有查出is_locked字段");
                                return false;
                            }
                        }
                        ids.push(item.id);
                    }
                    this.tool.editor.is.ids=ids;
                    this.tool.editor.r=i;
                    this.tool.editor.is.table=table;
                    this.tool.editor.admin.show=true;
                    this.tool.editor.admin.action=type;
                }else{
                    this.warnMsg("请选择要操作的数据！");
                }
            },
            restoreData(){
                let ids=this.tool.editor.is.ids;
                let table=this.tool.editor.is.table;
                let sql=`update ${table} set is_deleted=0 where id in ('${ids.join("','")}')`;
                let q=fco.open2.query;
                q.disUpdate=false;
                q.sql(sql).table(table).key("update"+table).reset();
                q.execute();
                if(q.flag){
                    this.successMsg("所选数据已恢复！");
                    this.executeSql();
                }else{
                    this.errorMsg("所选数据恢复失败："+q.error);
                }
                q.disUpdate=true;
            },
            lockData(){
                let ids=this.tool.editor.is.ids;
                let table=this.tool.editor.is.table;
                let sql=`update ${table} set is_locked=1 where id in ('${ids.join("','")}')`;
                let q=fco.open2.query;
                q.disUpdate=false;
                q.sql(sql).table(table).key("lock"+table).reset();
                q.execute();
                if(q.flag){
                    this.successMsg("所选数据已锁定！");
                    this.executeSql();
                }else{
                    this.errorMsg("所选数据锁定失败："+q.error);
                }
                q.disUpdate=true;
            },
            unlockData(){
                let ids=this.tool.editor.is.ids;
                let table=this.tool.editor.is.table;
                let sql=`update ${table} set is_locked=null where id in ('${ids.join("','")}')`;
                let q=fco.open2.query;
                q.disUpdate=false;
                q.sql(sql).table(table).key("unlock"+table).reset();
                q.execute();
                if(q.flag){
                    this.successMsg("所选数据已解锁！");
                    this.executeSql();
                }else{
                    this.errorMsg("所选数据解锁失败："+q.error);
                }
                q.disUpdate=true;
            },
            delData(i){
                let arr=this.tool.sql.res[i].selection;
                this.myconsole().log("delData",i,arr);
                if(arr.length>0){
                    let ids=[];
                    let table="";
                    for(let item of arr){
                        table=item.CCObjectAPI;
                        if(item.id){
                            ids.push(item.id);
                        }else{
                            this.warnMsg("所选数据没有查出ID字段");
                            return false;
                        }
                    }
                    this.tool.editor.del.ids=ids;
                    this.tool.editor.r=i;
                    this.tool.editor.del.table=table;
                    this.tool.editor.admin.show=true;
                    this.tool.editor.admin.action="editorDelData";
                }else{
                    this.warnMsg("请选择要删除的数据！");
                }
            },
            editData(i){
                this.tool.editor.r=i;
                let res=this.tool.sql.res[i];
                this.myconsole().log("editData",i,res.selection);
                if(res.selection.length>0){
                    for(let item of res.selection){
                        if(!item.id){
                            this.warnMsg("所选数据没有查出ID字段");
                            return false;
                        }
                    }
                    this.tool.editor.show=true;
                    let data=res.data[0];
                    let table=data.CCObjectAPI;
                    fco.open().select().from("TP_SYS_OBJECT").sql(`select label from TP_SYS_OBJECT where schemetable_name='${table}'`);
                    let label=fco.getOne().label;
                    this.tool.editor.title=`${label}【${table}】修改数据`;
                    let columns=this.getTableColumns(table,true);
                    this.tool.editor.header.all=columns;
                    this.tool.editor.table=table;
                    this.resetEditor();
                    this.tool.editor.data=res.selection;
                }else{
                    this.warnMsg("请选择要修改的数据！");
                }
            },
            saveSqlHistory(sqlstr){
                let table="sqlhistory";
                let userId=fus.getUserId();
                let q=fco.open2.query;
                q.sql(`select count(*) as total from ${table} where sqlstr='${sqlstr}' and createbyid='${userId}' and is_deleted=0`)
                    .table(table).key("num").reset();
                q.execute();
                if(q.result.num.one.total==0){
                    let i=fco.open2.insert;
                    i.table=table;
                    i.list=[{sqlstr}];
                    i.execute();
                }
                this.loadSqlHistory();
            },
            loadSqlHistory(){
                let table="sqlhistory";
                let userId=fus.getUserId();
                let q=fco.open2.query;
                q.sql(`select * from ${table} where createbyid='${userId}' and is_deleted=0 order by createdate desc`)
                    .table(table).key("history").reset();
                q.execute();
                this.tool.sql.expHistory=q.result.history.list;
            },
            delSqlHistory(item){
                this.$confirm(`确定删除导出历史SQL【${item.name}】？`)
                    .then(()=>{
                        let d=fco.open2.delete;
                        d.table=item.CCObjectAPI;
                        d.list=[{id:item.id}];
                        d.execute();
                        if(d.flag){
                            this.loadSqlHistory();
                        }
                    })
                    .catch(()=>{
                        this.loadSqlHistory();
                    });
            },
            renameSqlHistory(item){
                let table="sqlhistory";
                let userId=fus.getUserId();
                let q=fco.open2.query;
                let option={
                    closeOnClickModal:false,
                    inputValidator:(value)=>{
                        if(!value){
                            return "名称不能为空";
                        }
                        q.sql(`select count(*) as total from ${table} where name='${value}' and createbyid='${userId}' and is_deleted=0`)
                            .table(table).key("history").reset();
                        q.execute();
                        if(q.result.history.one.total>0){
                            return "名称已存在";
                        }
                        return true;
                    },
                };
                this.$prompt(`确定重命名【${item.name}】?`,option).then(({value}) => {
                    this.myconsole().log("renameSqlHistory",value);
                    let u=fco.open2.update;
                    u.table=table;
                    u.list=[{id:item.id,name:value}];
                    u.execute();
                    this.loadSqlHistory();
                })
                .catch(()=>{
                    this.loadSqlHistory();
                });
            },
            expData(i,type){
                this.myconsole().log("expData",type,i);
                let res=this.tool.sql.res[i];
                if(!this.isQuery(res.sql)){
                    this.warnMsg("当前不是查询语句，不支持导出！");
                    return false;
                }
                let table=res.data[0].CCObjectAPI;
                let header={};
                for(let f in res.header){
                    header[f]=res.header[f];
                }
                let fileName=table||"";
                for(let t of this.tool.sql.excel.types){
                    if(type==t.value){
                        fileName+=t.label+(new Date().getTime());
                        break;
                    }
                }
                let sheets=[
                    {
                        name:table,
                        data:[header],
                    },
                    {
                        name:"sql",
                        data:[
                            {
                                sql:res.sql,
                            }
                        ],
                    },
                ];
                if(type=="expCurrent"){
                    this.tool.loading=true;
                    for(let item of res.data){
                        delete item.CCObjectAPI;
                        for(let f in item){
                            if(res.format[f]){
                                item[f]=res.format[f](item[f]);
                            }
                        }
                    }
                    sheets[0].data=sheets[0].data.concat(res.data);
                    this.myconsole().log("expData",type,sheets);
                    fus.excel(fileName).sheets(sheets).exp();
                    this.tool.loading=false;
                }else if(type=="expAll"){
                    this.tool.loading=true;
                    let expAll=()=>{
                        let q=fco.open2.query;
                        q.sql(res.sql).table(table).key("all").reset();
                        q.execute();
                        for(let item of q.result.all.list){
                            delete item.CCObjectAPI;
                            for(let f in item){
                                if(res.format[f]){
                                    item[f]=res.format[f](item[f]);
                                }
                            }
                        }
                        this.$confirm(`查询到${q.result.all.list.length}条数据，导出过程很漫长，确认导出所有？`)
                            .then(()=>{
                                sheets[0].data=sheets[0].data.concat(q.result.all.list);
                                this.myconsole().log("expData",type,sheets);
                                fus.excel(fileName).sheets(sheets).exp();
                                this.tool.loading=false;
                            })
                            .catch(()=>{
                                this.tool.loading=false;
                            });
                    };
                    window.setTimeout(expAll,1000);
                }else if(type=="expSelection"){
                    if(res.selection.length==0){
                        this.warnMsg("请选择要导出的数据！");
                    }else{
                        this.tool.loading=true;
                        for(let item of res.selection){
                            delete item.CCObjectAPI;
                            for(let f in item){
                                if(res.format[f]){
                                    item[f]=res.format[f](item[f]);
                                }
                            }
                        }
                        sheets[0].data=sheets[0].data.concat(res.selection);
                        this.myconsole().log("expData",type,sheets);
                        fus.excel(fileName).sheets(sheets).exp();
                        this.tool.loading=false;
                    }
                }
                this.saveSqlHistory(res.sql);
            },
            inputTab(){
                document.execCommand("insertText",false,"   ");
            },
            executeScript(){
                let fcs=this.changeFcs();
                let that=this;
                let code=that.tool.script.code;
                let tool={
                    select(columns){
                        return {
                            from(table,view){
                                return {
                                    where(where){
                                        let views="";
                                        if(view){
                                            views=`(${view}) as `;
                                        }
                                        let sql=`select ${columns} from ${views}${table} where ${where}`;
                                        return {
                                            one(){
                                                return fcs.cqlQueryOne(table,sql,1);
                                            },
                                            list(){
                                                return fcs.cqlQuery(table,sql,1);
                                            }
                                        }
                                    },
                                };
                            },
                        };
                    },
                    insert(table){
                        return {
                            values(list){
                                return fcs.insert(table,list);
                            },
                        };
                    },
                    delete(table){
                        return {
                            where(where){
                                let sql=`select id from ${table} where ${where}`;
                                let list=fcs.cqlQuery(table,sql,1);
                                let arr=[];
                                for(let item of list){
                                    arr.push({id:item.id});
                                }
                                return fcs.delete(table,arr);
                            },
                            ids(...ids){
                                let arr=[];
                                for(let id of ids){
                                    arr.push({id:id});
                                }
                                return fcs.delete(table,arr);
                            },
                        };
                    },
                    update(table){
                        return {
                            set(set){
                                return {
                                    where(where){
                                        if(Array.isArray(set)){
                                            return {
                                                lt(lt){
                                                    if(where){
                                                        if(Array.isArray(where)){
                                                            if(set.length==where.length){
                                                                for(let i in where){
                                                                    if(set[i].id){
                                                                        continue;
                                                                    }
                                                                    set[i].id=where[i];
                                                                }
                                                            }else{
                                                                for(let s of set){
                                                                    if(!s.id){
                                                                        throw "要修改的数据没有id";
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }else{
                                                        for(let s of set){
                                                            if(!s.id){
                                                                throw "要修改的数据没有id";
                                                            }
                                                        }
                                                    }
                                                    if(lt){
                                                        return fcs.updateLt(table,set);
                                                    }
                                                    return fcs.update(table,set);
                                                },
                                            };
                                        }else{
                                            let sql=`update ${table} set ${set} where ${where}`;
                                            return fcs.cqlQuery(table,sql,1);
                                        }
                                    },
                                };
                            },
                        };
                    },
                    compare(columns){
                        return {
                            from(...tables){
                                return {
                                    where(...wheres){
                                        that.tool.script.titles=[{field:"field",text:"对比字段"}];
                                        let result=[];
                                        let list=[]
                                        let n=0;
                                        for(let i=0;i<tables.length;i++){
                                            let table=tables[i];
                                            let where=wheres[i];
                                            let sql=`select ${columns} from ${table} where ${where}`;
                                            let arr=fcs.cqlQuery(table,sql,1);
                                            if(arr.length>0){
                                                if(n==0){
                                                    for(let col in arr[0]){
                                                        result.push({field:col});
                                                    }
                                                }
                                                for(let ar of arr){
                                                    list.push(ar);
                                                }
                                                n++;
                                            }
                                        }
                                        for(let i=0;i<list.length;i++){
                                            that.tool.script.titles.push({field:"data"+(i+1),text:"对比数据"+(i+1)});
                                        }
                                        for(let res of result){
                                            for(let i=0;i<list.length;i++){
                                                res["data"+(i+1)]=list[i][res.field];
                                            }
                                        }
                                        that.tool.script.result=result;
                                    },
                                };
                            },
                        };
                    },
                    log(html,over){
                        if(over){
                            that.tool.script.html="";
                        }
                        that.tool.script.html+=html;
                    },
                    execute(){
                        let script=code;
                        script=`(function(select,update,insertInto,deleteFrom,compare,log,tool){
                                ${script}
                            })(this.select,this.update,this.insert,this.delete,this.compare,this.log)`
                        that.myconsole().log("executeScript",script);
                        try {
                            eval(script);
                        } catch (e) {
                            this.log(`<p style="color:red;">${e}</p>`,1);
                        }
                    }
                };
                tool.execute();
            },
            clearScript(){
                this.tool.script.code="";
            },
            saveScript(){
                let code=this.tool.script.code;
                this.saveHistory("script",code);
            },
            showMenu(table,e){
                e.preventDefault();
                this.tool.tables.current={...table};
                this.tool.tables.menu.x=e.x;
                this.tool.tables.menu.y=e.y;
                this.tool.tables.menu.show=true;
            },
            hideMenu(){
                this.tool.tables.menu.show=false;
            },
            addSql(act,e){
                let table=this.tool.tables.current.schemetableName;
                let sql="";
                switch (act) {
                    case "update":
                        sql=`update ${table} set name='test' where id='123'`;
                        break;
                    default:
                        sql=`select * from ${table}`;
                }
                if(e){
                    this.tool.sql.code=sql;
                    this.executeSql();
                }else{
                    let code=this.tool.sql.code;
                    if(code!=""){
                        if(!code.endsWith(";")){
                            this.tool.sql.code+=";";
                        }
                        this.tool.sql.code+="\n";
                    }
                    this.tool.sql.code+=sql;
                }
                this.hideMenu();
            },
            addData(){
                this.tool.editor.show=true;
                let current=this.tool.tables.current;
                let label=current.label;
                let table=current.schemetableName;
                this.tool.editor.title=`${label}【${table}】新增数据`;
                let columns=this.getTableColumns(table,true);
                this.tool.editor.header.all=columns;
                this.tool.editor.table=table;
                this.hideMenu();
                this.resetEditor();
            },
            editorShowHeader(){
                this.tool.editor.step="header";
            },
            editorShowData(){
                let headers=this.tool.editor.header.select;
                if(headers.length>0){
                    this.tool.editor.step="data";
                    if(headers.length>8){
                        for(let header of headers){
                            header.width=150;
                        }
                    }
                    let list=this.tool.editor.data;
                    for(let item of list){
                        for(let header of headers){
                            if(header.type=="Y"){
                                let lookup=header.lookup;
                                let table=lookup.schemetableName;
                                let id=item[header.field];
                                let obj=fco.open().select("name").from(table).where(`id='${id}'`).one();
                                item[header.field+"_name"]=obj.name;
                                this.myconsole().log("editorShowData",header.field,obj.name);
                            }
                        }
                    }
                }else{
                    this.$message.warning("请先选择字段！");
                }
            },
            editorShowHelp(){
                let help=this.tool.editor.current.help;
                this.myconsole().log("editorShowHelp",help);
                help.show=true;
                if(help.show){
                    let columns=this.tool.editor.header.all;
                    let parents=["<ol>"];
                    for(let col of columns){
                        parents.push(`<li><b>${col.field}</b>(${col.label})</li>`);
                    }
                    parents.push("</ol>");
                    help.parent=parents.join("");
                    if(help.children=="<i class='el-icon-loading'></i>"){
                        let table=this.tool.editor.current.table;
                        let load=()=>{
                            let fields=this.getTableColumns(table);
                            let children=["<ol>"];
                            for(let col of fields){
                                children.push(`<li><b>${col.field}</b>（${col.label}）</li>`);
                            }
                            children.push("</ol>");
                            help.children=children.join("");
                        };
                        setTimeout(load,1000);
                    }
                }
            },
            editorHideHelp(){
                this.tool.editor.current.help.show=false;
            },
            editorClose(done){
                this.editorShowHeader();
                let help=this.tool.editor.current.help;
                help.parent="";
                help.children="<i class='el-icon-loading'></i>";
                this.myconsole().log("editorClose",this.tool.editor.step);
                done();
            },
            selectHeader(arr){
                this.tool.editor.header.select=arr;
                let header=arr[arr.length-1];
                let list=this.tool.editor.data;
                for(let item of list){
                    if(header.type=="Y"){
                        if(!item.id){
                            item[header.field]="";
                        }
                        item[header.field+"_name"]="";
                    }
                }
                this.myconsole().log("selectHeader",arr,list);
            },
            headerSelectable(row){
                return row.field!="id"&&row.type!="V";
            },
            addRow(n){
                n=n||1;
                for(let i=0;i<n;i++){
                    let obj={};
                    let headers=this.tool.editor.header.select;
                    for(let header of headers){
                        if(header){
                            obj[header.field]="";
                            if(header.type=="Y"){
                                obj[header.field+"_name"]="";
                            }
                        }
                    }
                    obj.CCObjectAPI=this.tool.editor.table;
                    this.tool.editor.data.push(obj);
                }
            },
            addRows(){
                let option={
                    inputType:"number",
                    closeOnClickModal:false,
                    inputValidator:(val)=>{
                        if(val<2){
                            return "最小值不能小于2";
                        }else if(val>51){
                            return "最大值不能大于50";
                        }
                        return true;
                    },
                };
                this.$prompt("添加几行？",option)
                    .then((res)=>{
                        this.addRow(res.value*1);
                    })
                    .catch(()=>{});

            },
            removeRow(i){
                this.tool.editor.data.splice(i,1);
            },
            updateData(){
                let list=this.tool.editor.data;
                let fields=[];
                for(let header of this.tool.editor.header.select){
                    fields.push(header.field);
                }
                let updates=[];
                let table=list[0].CCObjectAPI;
                for(let item of list){
                    if(item.id) {
                        let data={id:item.id};
                        for(let f of fields){
                            data[f]=item[f];
                        }
                        updates.push(data);
                    }
                }
                let update=fco.open2.update;
                update.table=table;
                update.list=updates;
                update.execute();
                let flag=update.flag;
                let title=this.tool.editor.title;
                if(flag){
                    this.successMsg(title+"成功！");
                    this.tool.editor.show=false;
                }else{
                    this.errorMsg(title+update.error);
                }
            },
            saveData(){
                let list=this.tool.editor.data;
                if(list.length==0){
                    this.warnMsg("没有需要保存的数据！");
                    return false;
                }
                let inserts=[];
                let updates=[];
                let table=list[0].CCObjectAPI;
                for(let item of list){
                    if(item.id){
                        updates.push({...item});
                    }else{
                        let obj={...item};
                        delete obj.CCObjectAPI;
                        if(fus.notEmpty(obj)){
                            inserts.push({...item});
                        }else{
                            this.warnMsg("新增数据不能为空！");
                            return false;
                        }
                    }
                }
                let inserted=true;
                let insert=fco.open2.insert;
                if(inserts.length>0){
                    insert.table=table;
                    insert.list=inserts;
                    insert.execute();
                    inserted=insert.flag;
                    this.successMsg(title+"成功！");
                }
                let title=this.tool.editor.title;
                if(inserted){
                    if(updates.length>0){
                        this.tool.editor.admin.show=true;
                        this.tool.editor.admin.action="updateData";
                    }else{
                        this.resetEditor();
                        this.tool.editor.show=false;
                        this.tool.editor.step="header";
                    }
                }else{
                    this.errorMsg(title+"失败："+insert.error);
                }
            },
            resetEditor(){
                this.tool.editor.data=[];
                this.tool.editor.header.select=[];
            },
            editorDelData(){
                let ids=this.tool.editor.del.ids;
                let table=this.tool.editor.del.table;
                this.myconsole().warn("editorDelData",table,ids);
                let del=fco.open2.delete;
                del.table=table;
                for(let id of ids){
                    del.list.push({id});
                }
                del.execute();
                if(del.flag){
                    this.successMsg("删除成功！");
                    this.executeSql();
                }else{
                    this.errorMsg(del.error);
                }
            },
            anchorHeader(){
                let all=this.tool.editor.header.all;
                let keyword=this.tool.editor.header.keyword;
                if(keyword!=""){
                    let anchors=[];
                    for(let item of all){
                        for(let f in item){
                            let val=item[f]+"";
                            if(val.indexOf(keyword)>-1){
                                anchors.push(val);
                            }
                        }
                    }
                    this.tool.editor.header.anchors=anchors;
                }else{
                    this.tool.editor.header.anchors=[];
                    this.tool.editor.header.an=-1;
                }
                this.myconsole().log("anchorHeader",this.tool.editor.header.keyword,this.tool.editor.header.anchors);
            },
            nextAnchor(){
                let anchors=this.tool.editor.header.anchors;
                this.tool.editor.header.an++;
                if(this.tool.editor.header.an>=anchors.length){
                    this.tool.editor.header.an=0;
                }
                window.location.hash="#"+anchors[this.tool.editor.header.an];
            },
            prevAnchor(){
                let anchors=this.tool.editor.header.anchors;
                this.tool.editor.header.an--;
                if(this.tool.editor.header.an<0){
                    this.tool.editor.header.an=anchors.length-1;
                }
                window.location.hash="#"+anchors[this.tool.editor.header.an];
            },
            highLight(val){
                let anchors=this.tool.editor.header.anchors;
                let an=this.tool.editor.header.an;
                if(val==anchors[an]){
                    return "primary";
                }
                return "";
            },
            adminValidate(){
                let admin=this.tool.editor.admin;
                let action=admin.action;
                admin.userErr="";
                admin.pwdErr="";
                let username=admin.username;
                let password=admin.password;

                if(username==""){
                    admin.userErr="请输入管理员账号";
                }else{
                    let user=fco.open().select().from("ccuser").where(`loginname='${username}'`).one();
                    if(user!=null){
                        if(user.profile!="aaa000001"){
                            admin.userErr="输入账号简档不是系统管理员";
                        }else{
                            let res=fus.get("https://site.cloudcc.com/api/appURL/get").header().data({username}).send();
                            if(res.flag=="SUCCESS"){
                                let hostname=res.result;
                                if(password==""){
                                    admin.pwdErr="请输入管理员密码";
                                }else{
                                    res=fus.post(`${hostname}/distributor.action`).header().json()
                                        .data({serviceName:"clogin",userName:username,password})
                                        .search(true).send();
                                    if(res.result){
                                        this[action]();
                                        if(!fus.isLocal()){
                                            admin.username="";
                                            admin.password="";
                                        }
                                        this.tool.editor.admin.show=false;

                                    }else{
                                        admin.pwdErr=res.returnInfo;
                                    }
                                }
                            }
                        }
                    }else{
                        admin.userErr="管理员账号不存在";
                    }
                }
            },
            viewLookup(lookup){
                this.tool.tables.current.id=lookup.id;
                this.tool.tables.current.label=lookup.label;
                this.tool.tables.current.schemetableName=lookup.schemetableName;
                this.viewTable();
            },
            async viewTable(){
                let id=this.tool.tables.current.id;
                let label=this.tool.tables.current.label;
                let table=this.tool.tables.current.schemetableName;
                this.tool.fields.table=table;
                this.tool.fields.his=table;
                this.tool.fields.history[table]={id,label,schemetableName:table};
                // 切换对象时：清空字段搜索关键字，避免沿用上一次筛选条件
                this.tool.fields.keyword="";
                // 异步分页加载字段：默认先加载30个
                await this.listFields(1);
                this.tool.fields.collapse=["fields"];
                this.tool.fields.title=`${label}【${table}】`;
                this.hideMenu();
            },
            getTableColumns(tableName,editable=false){
                let fcs=this.changeFcs();
                let sql="select " +
                    "t1.id,t1.iscustom,t1.schemefield_length,t1.schemefield_name,t1.schemefield_type,t2.label_name,t1.lookup_obj,t2.relation_id" +
                    " from  " +
                    "TP_SYS_SCHEMETABLE t1,tp_sys_multi_lang t2  where t1.SCHEMETABLE_ID in (" +
                    `select id from TP_SYS_OBJECT where schemetable_name='${tableName}'` +
                    ") " +
                    "and t2.relation_id = t1.id and t2.type='field' and country='zh' " +
                    "order by t1.schemefield_name<>'id',t1.schemefield_name<>'name',t1.iscustom<>1,t1.createdate";
                let list=fcs.cqlQuery("TP_SYS_SCHEMETABLE",sql,1);
                let columns=[];
                for(let item of list){
                    let column={label:item.labelName,field:item.schemefieldName,type:item.schemefieldType};
                    if(editable){
                        if(item.lookupObj){
                            let lookup=fcs.cqlQueryOne("TP_SYS_OBJECT",`select schemetable_name,label from TP_SYS_OBJECT where id='${item.lookupObj}'`);
                            column.lookup=lookup;
                        }
                        if(column.type=="L"){
                            let options=fcs.cqlQuery("tp_sys_code",`select codevalue from tp_sys_code where codetype='${item.id}'`);
                            column.options=options;
                        }
                    }
                    columns.push(column);
                }
                /*let sf=[{codevalue:"0"},{codevalue:"1"}];
                columns.push({field:"is_deleted",label:"是否删除",type:"L",options:sf});
                columns.push({field:"is_locked",label:"是否锁定",type:"L",options:sf});*/
                this.myconsole().log("getTableColumns",columns);
                return columns;
            },
            getTableAndWhere(sql){
                let table=null;
                let where=null;
                let column=null;
                let lower=sql.toLowerCase();
                if(lower.trim().startsWith("update")){
                    let a=lower.indexOf("update ")+7;
                    let b=lower.indexOf(" set ");
                    if(b>-1){
                        table=sql.substring(a,b).trim();
                        let c=lower.indexOf(" where ");
                        if(c==-1){
                            c=sql.length;
                        }
                        where=sql.substring(c);
                    }
                }else if(lower.trim().startsWith("select")){
                    let a=lower.indexOf("from ")+5;
                    let b=lower.indexOf(" where ");
                    if(b==-1){
                        b=lower.indexOf(" limit ");
                        if(b==-1){
                            b=sql.length;
                        }
                    }
                    table=sql.substring(a,b).trim();
                    if(table.indexOf(" ")>-1){
                        table=table.substring(0,table.indexOf(" "));
                    }
                    where=sql.substring(b);
                    let select="select ";
                    let from=" from";
                    let s=lower.indexOf(select);
                    let e=lower.indexOf(from);
                    column=lower.substring(s+select.length,e);
                }else if(lower.trim().startsWith("delete")){
                    let a=lower.indexOf("from ")+5;
                    if(a==-1){
                        a=lower.indexOf("delete ")+7;
                    }
                    let b=lower.indexOf(" where ");
                    if(b==-1){
                        b=sql.length;
                    }
                    table=sql.substring(a,b).trim();
                    where=sql.substring(b);
                }
                return {column,table,where};
            },
            selectTable(row){
                // 选中对象：同时刷新导入表头、并折叠展示字段
                this.tool.tables.current={...row};
                this.viewTable();
                let table=row.schemetableName;
                this.tool.excel.table={...row};
                let columns=this.getTableColumns(table);
                let headers=[];
                let filter={
                    field(f){
                        return f=="id"||f=="createdate"||f=="lastmodifydate";
                    },
                    type(t){
                        return t=="FL"||t=="Z"||t=="IMG";
                    },
                };
                for(let col of columns){
                    if(filter.field(col.field)){
                        continue;
                    }
                    if(filter.type(col.field)){
                        continue;
                    }
                    headers.push({label:col.label,required:false,key:col.field});
                }
                this.tool.excel.headers.all=headers;
                this.myconsole().log("selectTable",table,headers);
            },
            restoreImpExcelData(){
                this.tool.excel={
                    tab:"impHeader",
                    html:"tableHtml",
                    table:{
                        label:"某对象",
                    },
                    headers:{
                        all:[],
                        select:[],
                    },
                    percent:{
                        value:0,
                        text:"",
                    },
                };
            },
            changeImpTab(tab){
                if(tab.name=="impFile"){
                    if(this.tool.excel.headers.select.length==0){
                        this.warnMsg("请"+tab.label+"！");
                        this.tool.excel.tab="impHeader";
                    }
                }
            },
            changeTab(tab){
                this.myconsole().log("changeTab",tab.name,tab.label);
            },
            checkExcel(file){
                let types=["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-excel"];
                let isExcel=false;
                for(let type of types){
                    if(type==file.raw.type){
                        isExcel=true;
                        break;
                    }
                }
                if(!isExcel){
                    return "选择的文件不是EXCEL！";
                }
                return null;
            },
            importExcel(file){
                let msg=this.checkExcel(file);
                if(msg!=null){
                    this.warnMsg(msg);
                    return false;
                }
                let all=this.tool.excel.headers.all;
                let headers=[];
                let header={};
                for(let item of all){
                    header[item.key]={...item,field:item.key};
                }
                let list=this.tool.excel.headers.select;
                for(let f of list){
                    headers.push(header[f]);
                }
                let data={
                    list:[],
                    percent:this.tool.excel.percent,
                };
                fus.excelToJson(file).headers(headers).data(data)
                .execute([
                    ()=>{
                        data.percent.value=100;
                        let thead='<thead><tr>';
                        for(let f in data.list[0]){
                            thead+=`<th>${header[f].label}</th>`;
                        }
                        thead+='</tr></thead>';
                        let tbody='<tbody>';
                        for(let item of data.list){
                            tbody+='<tr>';
                            for(let f in item){
                                tbody+=`<td>${item[f]}</td>`;
                            }
                            tbody+='</tr>';
                        }
                        tbody+='</tbody>';
                        this.tool.excel.html=`<table>${thead}${tbody}</table>`;
                        this.myconsole().log("importExcel",data.list);
                    },
                ]);
            },
            filterFieldInput(){
                // 防抖：输入过程中不要每个字符都请求
                if(this._fieldFilterTimer){
                    clearTimeout(this._fieldFilterTimer);
                }
                this._fieldFilterTimer=setTimeout(async ()=>{
                    await this.filterField();
                },300);
            },
            async filterField(){
                // 关键字变化：从第 1 页开始重新按关键字分页查询
                if(!this.tool.fields.table){
                    return;
                }
                this.tool.fields.page.current=1;
                await this.listFields(1);
            },
            createQuery(){
                let table=this.tool.fields.table;
                let list=this.tool.fields.tables[table];
                let cols=[];
                for(let item of list){
                    if(item.schemefieldType!="Z"){
                        cols.push(item.schemefieldName);
                    }
                }
                let sql=`select ${cols.join()} from ${table}`;
                let code=this.tool.sql.code;
                if(code!=""){
                    if(!code.endsWith(";")){
                        this.tool.sql.code+=";";
                    }
                    this.tool.sql.code+="\n";
                }
                this.tool.sql.code+=sql;
            },
            getFieldType(type){
                let types={
                    A:"富文本",
                    S:"文本",
                    D:"日期",
                    F:"日期/时间",
                    V:"自动编号",
                    N:"数字",
                    Y:"查找关系",
                    L:"选项列表",
                    ct:"多币种",
                    c:"币种",
                    C:"币种",
                    X:"文本区",
                    U:"URL",
                    R:"记录类型",
                    FL:"文件",
                    E:"邮箱",
                    Z:"公式",
                    B:"复选框",
                    H:"电话",
                    J:"文本区（长）",
                    MR:"查找多选",
                    LT:"地理定位",
                    AD:"地址",
                    P:"百分比",
                    IMG:"图片",
                    M:"主详信息关系",
                };
                if(types[type]){
                    return types[type];
                }
                return type;
            },
            helpAlign(f){
                let align={type:"center",name:"center",method:"left",param:"left",result:"left"};
                return align[f];
            },
            helpWidth(f){
                let width={type:80,name:100,};
                return width[f];
            },
            scriptEventListener(){
                let js=document.querySelector("#jscode");
                js.addEventListener("click",()=>{
                    this.scriptInput();
                },false);
            },
            scriptInput(){
                let jscode=document.querySelector("#jscode");
                let t0=jscode.selectionStart;
                let t1=jscode.selectionEnd;
                let code=this.tool.script.code;
                let helps=this.tool.script.help.all;
                let list=[];
                for(let help of helps){
                    if(t0==t1){
                        let script=code.substring(0,t1);
                        if(script.endsWith(help.keyword)){
                            list.push({...help});
                        }
                    }else{
                        let script=code.substring(t0,t1);
                        if(script==help.keyword){
                            list.push({...help});
                        }
                    }
                }
                if(list.length>0){
                    this.tool.script.help.list=list;
                }
                if(t0==t1){
                    if(code==""||code.endsWith("\n")){
                        this.tool.script.help.list=[...helps];
                    }
                }
            },
            isSelect(header){
                return header.type=="Y";
            },
            isList(header){
                return header.type=="L";
            },
            isDate(header){
                return header.type=="D";
            },
            isDatetime(header){
                return header.type=="F";
            },
            selectLookup(i,header){
                let fcs=this.changeFcs();
                let current=this.tool.editor.current;
                current.index=i;
                current.title="选择"+header.label;
                current.id=header.field;
                current.name=header.field+"_name";
                let lookup=header.lookup;
                let table=lookup.schemetableName;

                current.table=table;
                let columns="";
                if(current.columns){
                    columns=","+current.columns;
                }
                let sql=`select id,name${columns} from ${table} where ${current.where}`;
                let list=fcs.cqlQuery(table,sql);
                if(list.length>0){
                    current.headers=[];
                    for(let f in list[0]){
                        if(f=="CCObjectAPI"){
                            continue;
                        }
                        current.headers.push(f);
                    }
                    current.list=list;
                }
                current.show=true;

                this.myconsole().log("selectLookup",current);
            },
            queryLookup(){
                let fcs=this.changeFcs();
                let current=this.tool.editor.current;
                let columns="";
                if(current.columns){
                    columns=","+current.columns;
                }
                let sql=`select id,name${columns} from ${current.table} where ${current.where}`;
                let list=fcs.cqlQuery(current.table,sql,1);
                if(list.length>0){
                    current.headers=[];
                    for(let f in list[0]){
                        if(f=="CCObjectAPI"){
                            continue;
                        }
                        current.headers.push(f);
                    }
                    current.list=list;
                    this.editorHideHelp();
                }
            },
            setLookup(row){
                let current=this.tool.editor.current;
                let item=this.tool.editor.data[current.index];
                let data={...item};
                for(let f in row){
                    if(f=="CCObjectAPI"){
                        continue;
                    }
                    if(f=="id"){
                        data[current.id]=row[f];
                    }else if(f=="name"){
                        data[current.id+"_name"]=row[f];
                    }else{
                        data[f]=row[f];
                    }
                }
                this.$set(this.tool.editor.data,current.index,data);
                this.myconsole().log("setLookup",current,row,data);
                current.show=false;
            },
            downloadTemplate(){
                let all=this.tool.excel.headers.all;
                let headers={};
                for(let item of all){
                    headers[item.key]=item.label;
                }
                let list=this.tool.excel.headers.select;
                this.myconsole().log("downloadTemplate.select",all,list,headers);
                let obj={};
                for(let f of list){
                    obj[headers[f]]=headers[f];
                }
                fus.excel(this.tool.excel.table.label+"模板"+(new Date().getTime()))
                    .sheets([
                        {
                            name:this.tool.excel.table.label,
                            data:[obj],
                        }
                    ]).exp();
            },
            testPaste(){
                window.addEventListener("paste",(e)=>{
                    let data=e.clipboardData||window.clipboardData;
                    let txt=data.getData("text/plain");
                    let arr=txt.split("\r\n");
                    let gj={};
                    for(let info of arr){
                        let items=info.split("\t");
                        gj[items[0]]=items[1];
                    }
                    this.myconsole().log("clipboard",JSON.stringify(gj));
                },false);
            },
            warnMsg(msg){
                this.$message.warning(msg);
            },
            errorMsg(msg){
                this.$message.error(msg);
            },
            successMsg(msg){
                this.$message.success(msg);
            },
            myconsole(){
                this.showLog=location.hostname=="localhost";
                if(this.showLog){
                    return console;
                }
                return {
                    log(){},
                    warn(){},
                    error(){},
                };
            }
            //自定义方法结束
        }
    };
</script>
<style>
    .sqlTool3 *{
        font-family: '微软雅黑';
    }
    .sqlTool3 .menuItem{
        padding: 5px 0;
    }
    .sqlTool3 .resultHeader{
        white-space: nowrap;
        text-align: center;
    }
    .sqlTool3 .resultData{
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
    }
    .sqlTool3 .fieldRow{
        padding:5px;
    }
    .sqlTool3 .fieldRow:hover{
        background-color: #ffaaaa;
    }
    .sqlTool3 .fieldEn{
        text-align: right;
    }
    .sqlTool3 .editBtn{
        margin: 0 0.5em;
    }
    .sqlTool3 .useTime{
        padding:1em;
        text-align: right;
        font-size:10px;
        color:#888888;
    }
    .sqlTool3 .resBtn{
        text-align: right;
    }

    /* 对象列表：字体与字段列表一致 */
    .sqlTool3 .objTable .el-table__cell{
        padding-top: 6px;
        padding-bottom: 6px;
        font-size: 13px;
        line-height: 18px;
    }
    .sqlTool3 .objTable .cell{
        padding-left: 6px;
        padding-right: 6px;
    }
    .sqlTool3 .objMoreBar{
        display:flex;
        align-items:center;
        justify-content: space-between;
        padding: 6px 0 0;
    }
    .sqlTool3 .objMoreTxt{
        font-size: 12px;
        color:#606266;
    }

    /* 字段列表更大更易读 */
    .sqlTool3 .fieldTable .el-table__header-wrapper th{
        font-size: 13px;
    }
    .sqlTool3 .fieldTable .el-table__header-wrapper th .cell{
        font-size: 13px;
        line-height: 18px;
    }
    .sqlTool3 .fieldTable .el-table__cell{
        font-size: 13px;
        padding-top: 6px;
        padding-bottom: 6px;
        line-height: 18px;
    }
    .sqlTool3 .fieldTable .el-link{
        font-size: 13px;
    }
    .sqlTool3 .fieldMoreBar{
        display:flex;
        align-items:center;
        justify-content: space-between;
        padding: 6px 0 0;
    }
    .sqlTool3 .fieldMoreTxt{
        font-size: 13px;
        color:#606266;
    }
    .sqlTool3 .sqlEditorWrap{
        position: relative;
        width: 100%;
        min-height: 140px;
    }
    .sqlTool3 .sqlEditorHl{
        position: absolute;
        inset: 0;
        margin: 0;
        padding: 8px 10px;
        box-sizing: border-box;
        border: 1px solid #DCDFE6;
        border-radius: 4px;
        background: #fff;
        color: #303133;
        /* 关键：pre 会保留模板缩进/换行空白，导致整体下移一行；将 pre 本身字体高度置 0，实际文本由 code 承载 */
        font-size: 0;
        line-height: 0;
        white-space: normal;
        overflow: hidden;
        pointer-events: none;
    }
    .sqlTool3 .sqlEditorCode{
        display:block;
        padding: 0;
        box-sizing: border-box;
        min-height: 100%;
        font-family: Consolas, '微软雅黑', monospace;
        font-size: 13px;
        line-height: 20px;
        letter-spacing: 0;
        word-spacing: 0;
        font-variant-ligatures: none;
        /* 自动换行：与 textarea 保持一致 */
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        word-break: break-word;
        tab-size: 4;
        will-change: transform;
    }
    /* 关键：确保高亮 token(span) 不会因为全局样式导致字体度量变化 */
    .sqlTool3 .sqlEditorCode *{
        font-family: inherit;
        font-size: inherit;
        line-height: inherit;
        font-weight: inherit;
        font-style: inherit;
        letter-spacing: inherit;
        word-spacing: inherit;
        font-variant-ligatures: inherit;
    }
    .sqlTool3 .sqlEditorTa{
        position: relative;
        width: 100%;
        height: 140px;
        padding: 8px 10px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 4px;
        background: transparent;
        color: transparent;
        -webkit-text-fill-color: transparent;
        caret-color: #303133;
        font-family: Consolas, '微软雅黑', monospace;
        font-size: 13px;
        line-height: 20px;
        font-weight: normal;
        font-style: normal;
        letter-spacing: 0;
        word-spacing: 0;
        font-variant-ligatures: none;
        tab-size: 4;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        word-break: break-word;
        resize: vertical;
        overflow: auto;
        outline: none;
    }
    .sqlTool3 .sqlEditorTa::selection{
        background: rgba(64,158,255,0.25);
        color: transparent;
        -webkit-text-fill-color: transparent;
    }
    .sqlTool3 .sqlEditorTa::-webkit-scrollbar{
        width:0;
        height:0;
    }
    .sqlTool3 .sqlEditorTa{
        scrollbar-width: none;
    }
    .sqlTool3 .sqlEditorWrap:focus-within .sqlEditorHl{
        border-color: #409EFF;
        box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
    }
    .sqlTool3 .sqlKw{ color:#C18401; font-weight:normal; }
    .sqlTool3 .sqlStr{ color:#1E8E3E; }
    .sqlTool3 .sqlCom{ color:#909399; font-style:normal; }
    .sqlTool3 .sqlNum{ color:#1A73E8; }
    .sqlTool3 .scriptHelp{
        opacity: 0.2;
    }
    .sqlTool3 .excel-html{
        padding:5px;
        border: 1px solid orange;
        box-sizing: border-box;
    }
    .sqlTool3 .excel-html:visited{
        border: 1px solid orange;
    }
    .sqlTool3 .excel-html table{
        border: 1px solid black;
        width:100%;
        border-spacing: 0;
        border-collapse: collapse;
    }
    .sqlTool3 .excel-html td,.sqlTool3 .excel-html th{
        border: 1px solid black;
        padding:3px;
    }
    .sqlTool3 .editor-help-label{
        padding:5px;
        border: 1px solid skyblue;
        text-align: center;
        font-weight: bold;
    }
    .sqlTool3 .editor-help-fields{
        padding:5px;
        border: 1px solid skyblue;
        box-sizing: border-box;
        height:50vh;
        overflow: auto;
    }
    .sqlTool3 .editor-help-close{
        cursor: pointer;
    }
</style>
