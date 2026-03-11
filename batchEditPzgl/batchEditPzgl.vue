<template>
    <div class="pzgl" @click="pzgl.menu.show=false;" v-loading="pzgl.loading">
        <el-row :gutter="10" style="margin-bottom: 10px;">
            <el-col :span="14">
                <table class="noborder" cellpadding="0" cellspacing="0">
                    <tr>
                        <td>物料名称</td>
                        <td>
                            <el-input v-model="pzgl.keyword.name"
                            :size="pzgl.size.input"
                            clearable
                            
                            >
                            </el-input>
                        </td>
                        <td>物料编码</td>
                        <td>
                            <el-input v-model="pzgl.keyword.wlbh"
                                      :size="pzgl.size.input"
                                      clearable
                                      
                            >
                            </el-input>
                        </td>
						<td>批次</td>
                        <td>
                            <el-input v-model="pzgl.keyword.pc"
                                      :size="pzgl.size.input"
                                      clearable
                                      
                            >
                            </el-input>
                        </td>
                        <td>发货状态</td>
                        <td>
                            <el-select v-model="pzgl.keyword.wlzt"
                                           :size="pzgl.size.input"
                                           
                                >
                                <el-option
                                    v-for="item in wlztoptions"
                                    :key="item.value"
                                    :label="item.label"
                                    :value="item.value">
                                </el-option>
                            </el-select>
                        </td>
                        <td>
                            <el-button :size="pzgl.size.button" @click="doSearch">搜索</el-button>
                        </td>
                    </tr>
                </table>
				<el-pagination
                    background
                    layout="total, sizes, prev, pager, next"
                    :total="pzgl.total"
                    :page-size="pzgl.page.size"
                    :pager-count="11"
                    :page-sizes="[200, 300, 600,99999]"
                    :current-page.sync="pzgl.page.current"
                    @current-change="listpzglCurrentChange"
                    @size-change="listpzglSizeChange"
                    style="margin-top: 1em;"
                    >
                    </el-pagination>
            </el-col>
            <el-col :span="2">&nbsp;</el-col>
            <el-col :span="8">
                <div style="text-align: right;padding-right: 2em;">
                    <el-button type="success" @click="exportPzgl" :size="pzgl.size.button">导出</el-button>&nbsp;
                    <el-button type="success" @click="exportPzgl2" :size="pzgl.size.button">导出（包含整机）</el-button>&nbsp;
                    <el-button type="success" @click="exportPzgl3" :size="pzgl.size.button">下发版</el-button>&nbsp;
                    <span v-if="false">变更结果：<span v-html="pzgl.bgjg"></span></span>
                </div>
            </el-col>
        </el-row>
        <el-table ref="pzglTable"
                :data="pzgl.data"
                :row-class-name="tableRowClassName"
                style="width: 100%"
                height="75vh"
                size="mini"
                border
                @selection-change="selectPzgl"
                @row-contextmenu="showMenu"
                @row-click="hideMenu"
                @header-click="hideMenu"
                @sort-change="sortPzgl"
                :span-method="mergeFb"
                row-key="id"
                :indent="0"
                lazy
                :load="showChildren"
                :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
        >
            <el-table-column
                    prop="order"
                    width="60"
                    align="center"
                    :fixed="true"
            >
                <template slot-scope="scope">
                    <template v-if="scope.row.type=='data'">
                        <span class="order data"
                              v-if="scope.row.hasChildren"
                        >{{scope.row.order}}</span>
                        <template v-else>
                            <div class="order data" v-if="!scope.row.isChild">{{scope.row.order}}</div>
                        </template>
                    </template>
                    <el-link :underline="false"
                             type="primary"
                             v-if="showRemove(scope.row)"
                             @click="removePzgl(scope.$index);"
                    >删除</el-link>
                </template>
            </el-table-column>
            <el-table-column
                    type="selection"
                    align="center"
                    :selectable="setSelectable"
                    :fixed="true"
            >
            </el-table-column>
            <el-table-column
                    v-for="(header,index) in pzgl.header"
                    :key="index"
                    :label="header.title"
                    :width="header.width"
                    :sortable="header.sortable"
                    :show-overflow-tooltip="showTooltip(header)"
            >
                <template slot-scope="scope">
                    <div v-if="header.title=='变更数量'">
                        <el-input v-if="bgslEditable(scope.row)"
                                  type="number"
                                  :size="pzgl.size.input"
                                  v-model="scope.row.bgsl"
                                  name="bgsl"
                                  @input="dataInput(scope.row,header,scope.$index);"
                        >
                        </el-input>
                        <div v-else class="center">{{scope.row.bgsl}}</div>
                    </div>
                    <div v-if="header.title!='变更数量'" :class="header.field">
                        <span v-if="header.title!='批次'" class="data">
                            <template v-if="scope.row.type=='data'">
                                <div v-if="header.field!='bgcx'" :class="header.classname">
                                    <span v-if="header.field!='wlsx'">
                                        <el-link class="el-icon-delete"
                                                 type="warning"
                                                 :underline="false"
                                                 title="删除数据"
                                                 v-if="deletable(header,scope.row)"
                                                 @click="delOnePzgl(scope.row);"
                                        ></el-link>&nbsp;
                                        <el-link class="el-icon-document-copy"
                                                 type="success"
                                                 :underline="false"
                                                 title="打包物料拆分"
                                                 v-if="dbwlSplitAble(header,scope.row)"
                                                 @click="splitDbwl(scope.row);"
                                        ></el-link>
                                        <el-link class="el-icon-sell"
                                                 type="success"
                                                 :underline="false"
                                                 title="物料拆分导入"
                                                 v-if="is9006(header,scope.row)"
                                                 @click="showImp9006(scope.row);"
                                        ></el-link>

                                        <template v-if="!isSplitData(header,scope.row)">
                                            <span v-if="dataShowType(header,scope.row,'read')">
                                                <!--<el-link type="primary"
                                                         :underline="true"
                                                         title="查看被拆分的物料"
                                                         v-if="header.field=='name'&&scope.row.fpzgl"
                                                         @click="show9006(scope.row);"
                                                         style="font-size:12px;"
                                                >{{scope.row[header.field]}}</el-link>-->
                                                <el-input v-model="scope.row[header.field]"
                                                          :size="pzgl.size.input"
                                                          v-if="wlzcbEditable(header,scope.row)"
                                                ></el-input>
                                                <span v-else>{{scope.row[header.field]}}</span>
                                            </span>
                                            <el-select v-model="scope.row[header.field]"
                                                       :size="pzgl.size.input"
                                                       @change="dataChange('pzgl',header.field,scope.row,scope.$index);"
                                                       v-if="dataShowType(header,scope.row,'select')"
                                            >
                                                <el-option v-for="(val,index) in pzglOptions(header.field,scope.$index)"
                                                           :key="index"
                                                           :label="val"
                                                           :value="val"
                                                ></el-option>
                                            </el-select>
                                        </template>
                                        <el-input v-model="scope.row[header.field]"
                                                  type="number"
                                                  :size="pzgl.size.input"
                                                  min="0"
                                                  @change="splitSource(scope.row);"
                                                  v-if="isSplitData(header,scope.row)"
                                        ></el-input>
                                        <el-link class="el-icon-document-copy"
                                                 type="primary"
                                                 :underline="false"
                                                 title="物料拆分"
                                                 v-if="splitCfwlAble(header,scope.row)"
                                                 @click="splitCfwl(scope.row);"
                                        ></el-link>
                                        <el-link class="el-icon-document-copy"
                                                 type="primary"
                                                 :underline="false"
                                                 title="查看整机"
                                                 v-if="splitZjwlAble(header,scope.row)"
                                                 @click="splitZjwl(scope.row);"
                                        ></el-link>
                                        <el-link class="el-icon-edit"
                                                 type="primary"
                                                 :underline="false"
                                                 title="修改分包"
                                                 v-if="fbEditable(header,scope.row)"
                                                 @click="editFb(scope.row);"
                                        ></el-link>
                                    </span>
                                    <el-tag v-else
                                             :underline="false"
                                             :type="wlsxColor(scope.row.wlsx)"
                                    >
                                        {{scope.row[header.field]}}
                                    </el-tag>
                                </div>
                                <div class="center" v-else>
                                    <el-link v-if="showBgcxBtn(scope.row)" type="primary" @click="queryXmwl(scope.row);">变更查询</el-link>
                                    <div style="text-align: left;" v-if="scope.row.wlsx=='分包'" v-html="fbFormat(scope.row)"></div>
                                </div>
                            </template>
                            <template v-if="scope.row.type=='empty'" >
                                <template v-if="pzgl.empty[header.field]=='text'">
                                    <el-input v-model="scope.row[header.field]"
                                              :size="pzgl.size.input"
                                              v-if="wlzcbEditable(header,scope.row)"
                                    ></el-input>
                                    <div v-else :class="header.classname">{{scope.row[header.field]}}</div>
                                </template>
                                <template v-if="pzgl.empty[header.field]=='autocomplete'">
                                    <el-autocomplete
                                            v-model="scope.row[header.field]"
                                            :size="pzgl.size.input"
                                            :fetch-suggestions="querySearch"
                                            placeholder="请选择物料"
                                            @select="((item)=>handleSelect(item,scope.$index))"
                                            popper-class="pzglxmwl"
                                    >
                                        <i slot="suffix"
                                           class="el-icon-search"
                                           style="margin-top:10px;cursor:pointer;"
                                           @click="showWl(scope.$index);"
                                        ></i>
                                        <template slot-scope="{ item }">
                                            <div><b>物料编码：</b>{{item.cpdm}}，<b>物料名称：</b>{{item.name}}，<b>型号：</b>{{item.normt}}，<b>采购类型：</b>{{item.cglx}}，<b>技术型号：</b>{{item.pzbjsxhbm}}</div>
                                        </template>
                                    </el-autocomplete>
                                </template>
                                <template v-if="pzgl.empty[header.field]=='input'">
                                    <el-input
                                            v-model="scope.row[header.field]"
                                            :size="pzgl.size.input"
                                    />
                                </template>
                                <template v-if="pzgl.empty[header.field]=='date'">
                                    <el-date-picker
                                            v-model="scope.row[header.field]"
                                            :size="pzgl.size.input"
                                            style="width:100%;"
                                    >
                                    </el-date-picker>
                                </template>
                                <el-select v-model="scope.row[header.field]"
                                           :size="pzgl.size.input"
                                           @change="dataChange('pzgl',header.field,scope.row,scope.$index);"
                                           v-if="dataShowType(header,scope.row,pzgl.empty[header.field])"
                                >
                                    <el-option v-for="(val,index) in pzglOptions(header.field,scope.$index)"
                                               :key="index"
                                               :label="val"
                                               :value="val"
                                    ></el-option>
                                </el-select>
                            </template>
                        </span>
                        <span v-if="header.title=='批次'">
                            <template v-if="scope.row.wlsx!='分包' && scope.row.wlsx!='培训物料' && scope.row.wlbh!='9000000005' && scope.row.wlbh!='9000000006' ">
                                <el-select
                                        v-if="!scope.row.isChild"
                                        v-model="scope.row.pc"
                                        :size="pzgl.size.input"
                                        placeholder="请选择批次"
                                        @change="changePc(scope.$index);">
                                    <el-option
                                            v-for="(item,index) in pzgl.pc"
                                            :key="index"
                                            :label="item.label"
                                            :value="item.value">
                                    </el-option>
                                </el-select>
                                <span v-else>{{scope.row.pc}}</span>
                            </template>
                        </span>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <div style="text-align: center;padding:1em;">
            <el-button type="danger"
                       icon="el-icon-delete"
                       @click="delPzgl"
                       :size="pzgl.size.button"
                       :loading="pzgl.btnLoading"
                       v-if="pzgl.showDel"
            >删除</el-button>
            <el-button type="warning"
                       icon="el-icon-folder-add"
                       @click="addFb"
                       :size="pzgl.size.button"
                       :loading="pzgl.btnLoading"
                       v-if="pzgl.isXmjl"
            >新增分包</el-button>
            <el-button type="primary"
                       icon="el-icon-circle-plus-outline"
                       @click="addEmpty"
                       :size="pzgl.size.button"
                       :loading="pzgl.btnLoading"
                       v-if="pzgl.isXmjl"
            >新增物料库物料</el-button>
            <el-button type="success"
                       icon="el-icon-s-check"
                       :size="pzgl.size.button"
                       :loading="pzgl.btnLoading"
                       @click="doSubmit"
                       :disabled="isButtonDisabled || pzgl.data.length==0"
                       v-if="pzgl.isXmjl"
            >提交变更审批</el-button>
            <el-button type="success"
                       icon="el-icon-document-checked"
                       @click="doSave"
                       :size="pzgl.size.button"
                       :loading="pzgl.btnLoading"
                       :disabled="isButtonDisabled || pzgl.data.length==0"
                       v-if="pzgl.isXmjl"
            >保存</el-button>
        </div>
        <el-dialog
                title="选择物料"
                :visible.sync="pzgl.wl.show"
                width="70%"
                top="5vh"
                :destroy-on-close="true"
                :close-on-click-modal="false"
                :modal="true"
                append-to-body
                :before-close="wlBeforeClose"
        >
            <el-row :gutter="10" style="margin-bottom: 10px;">
                <el-col :span="12">
                    <el-input v-model="pzgl.wl.keyword"
                              :size="pzgl.size.input"
                              placeholder="搜索产品物料"
                              clearable
                              @clear="searchWl"
                              @input="pasteWl"
                    >
                        <i class="el-icon-search" slot="prefix" style="margin-top: 10px;" />
                    </el-input>
                </el-col>
                <el-col :span="1">
                    <el-button :size="pzgl.size.button" @click="searchWl">搜索</el-button>
                </el-col>
            </el-row>
            <el-table
                    :data="pzgl.wl.data"
                    width="100%"
                    height="50vh"
                    :size="pzgl.size.table"
                    border
                    stripe
                    @selection-change="selectWl"
            >
                <el-table-column
                        type="selection"
                        align="center"
                        width="55">
                </el-table-column>
                <el-table-column width="50" label="序号">
                    <template slot-scope="scope">
                        <div style="text-align: center;">{{scope.$index+1}}</div>
                    </template>
                </el-table-column>
                <el-table-column
                        v-for="(header,index) in pzgl.wl.header"
                        :key="index"
                        :label="header.title"
                        :show-overflow-tooltip="true"
                >
                    <template slot-scope="scope">
                        <div class="data">
                            {{scope.row[header.field]}}
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <el-pagination
                    background
                    layout="total, sizes, prev, pager, next"
                    :total="pzgl.wl.total"
                    :page-size="pzgl.wl.page.size"
                    :pager-count="11"
                    :page-sizes="[10, 50, 100, 150, 200, 250]"
                    :current-page.sync="pzgl.wl.page.current"
                    @current-change="listProduct"
                    @size-change="productSizeChange"
                    style="margin-top: 1em;"
            >
            </el-pagination>
            <span slot="footer" class="dialog-footer">
                <el-button @click="cancelSelectWl" :size="pzgl.size.button">取消</el-button>
                <el-button type="primary" @click="addPzgl" :size="pzgl.size.button">确定</el-button>
            </span>
        </el-dialog>
        <el-dialog
                title="提交审批"
                :visible.sync="pzgl.sp.show"
                width="90vw"
                top="5vh"
                :close-on-click-modal="false"
                :modal="true"
                append-to-body
                @closed="approvalFinished"
        >
            <el-form :inline="false" label-position="top" style="height:50vh;overflow-y: auto;overflow-x: hidden;">
                <el-row v-for="(items,index) in pzgl.bgcx.items" :key="index" :gutter="50">
                    <template v-for="(item,idx) in items">
                        <el-col :key="idx" :span="8">

                            <el-form-item v-if="item.field=='fj'" :label="item.label" >
                                <el-upload
                                        ref="spupload"
                                        :data="pzgl.file.params"
                                        :headers="pzgl.file.headers"
                                        :before-upload="setFileInfo"
                                        :on-success="spUploadSuccess"
                                        :on-remove="spRmoveFile"
                                        :action="pzgl.file.action"
                                        :auto-upload="true"
                                        :show-file-list="true"
                                        :limit="10"
                                >
                                    <el-button slot="trigger" size="small" type="success">选择附件</el-button>
                                    <el-link :underline="false"
                                             type="primary"
                                             :title="fileTitle(pzgl.bgcx.data,item.field)"
                                             v-if="false"
                                             style="margin-left:1em;"
                                             @click="fileDownload(pzgl.bgcx.data,item.field);"
                                    >下载附件</el-link>
                                </el-upload>
                            </el-form-item>
                            <el-form-item v-else-if="item.field=='bgyy'" :label="item.label" required>
                                <el-select v-model="pzgl.bgcx.data[item.field]" :size="pzgl.size.input" placeholder="请选择变更原因">
                                    <el-option
                                            v-for="item in pzgl.bgcx.options"
                                            :key="item"
                                            :label="item"
                                            :value="item">
                                    </el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item v-else :label="item.label">
                                <el-input v-model="pzgl.bgcx.data[item.field]" :disabled="item.readonly" :readonly="item.readonly" :size="pzgl.size.input" />
                            </el-form-item>
                        </el-col>
                    </template>
                </el-row>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-link :underline="false" style="padding:0 1em;">
                    变更结果：{{pzgl.bgcxbgjg}}
                </el-link>
                <el-button @click="pzgl.sp.show=false" :size="pzgl.size.button">取消</el-button>
                <el-button type="primary"
                           @click="doApproval"
                           :size="pzgl.size.button"
                           :loading="pzgl.btnLoading"
                           :disabled="pzgl.sp.approved"
                >提 交</el-button>
            </span>
        </el-dialog>
        <el-dialog
                :title="pzgl.fb.title"
                :visible.sync="pzgl.fb.show"
                width="60vw"
                top="5vh"
                :close-on-click-modal="false"
                :modal="true"
                append-to-body
        >
            <el-form :inline="false" label-position="top" style="height:50vh;overflow-y: auto;overflow-x: hidden;">
                <el-row v-for="(items,index) in pzgl.fb.items" :key="index" :gutter="50">
                    <template v-for="(item,idx) in items">
                        <el-col :key="idx" :span="8">
                            <el-form-item :label="item.label" :required="item.required"
                            v-if="showFbSelect(item,pzgl.fb.data)">
                            
                                <el-input
                                    v-model="pzgl.fb.data[item.field]"
                                    :disabled="item.readonly || isFbjgReadonly(item)"
                                    :readonly="item.readonly || isFbjgReadonly(item)"
                                    :size="pzgl.size.input"
                                    v-if="item.type=='text'||item.type=='number'"
                                    :type="item.type"
                                ></el-input>
                                <el-upload
                                        ref="fbupload"
                                        :auto-upload="true"
                                        v-if="item.type=='file'"
                                        :show-file-list="elShowFileList(pzgl.fb.data,item.field)"
                                        :data="pzgl.file.params"
                                        :headers="pzgl.file.headers"
                                        :before-upload="setFileInfo"
                                        :on-success="fbUploadSuccess"
                                        :on-remove="fbRemoveFile"
                                        :action="pzgl.file.action"
                                        :destroy-on-close="true"
                                        :multiple="true"
                                        :file-list="pzgl.fb.fileList"
                                >
                                    <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
                                </el-upload>
                                <template v-if="showFileList(item)">
                                    <el-link v-for="(file,index) in pzgl.fb.data[item.field]"
                                             :key="index"
                                             :underline="false"
                                             type="primary"
                                    >{{file.filename}}</el-link>
                                </template>
                                <el-date-picker
                                        v-model="pzgl.fb.data[item.field]"
                                        :size="pzgl.size.input"
                                        v-if="item.type=='date'"
                                        style="width:100%;"
                                >
                                </el-date-picker>
                                <el-select v-model="pzgl.fb.data[item.field]"
                                           :size="pzgl.size.input"
                                           v-if="(isSelect(item)&& item.field != 'lshs') ||
                    						(isSelect(item) &&
                      						item.field == 'lshs' )"
                                           	style="width: 100%;"
                                           @change="dataChange('fb',item.field,pzgl.fb.data);"
                                           :disabled="fbNoSelect(pzgl.fb.data[item.field], item.field)" clearable
                                >
                                    <el-option v-for="(option,index) in item.options"
                                              :key="index"
                                              :value="option.value"
                                              :label="option.label"
                                    ></el-option>
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </template>
                </el-row>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="pzgl.fb.show=false" :size="pzgl.size.button">取消</el-button>
                <el-button type="primary"
                           @click="doFb"
                           :size="pzgl.size.button"
                           :loading="pzgl.btnLoading"
                >保存</el-button>
            </span>
        </el-dialog>
        <el-dialog title="修改物料"
                   :visible.sync="pzgl.wl9005.show"
                   width="60vw"
                   top="5vh"
                   :close-on-click-modal="false"
                   :modal="true"
                   append-to-body
        >
            <div style="width:95%;margin:auto;">
                <data-editor :help="false"
                             :orders="pzgl.wl9005.orders"
                             :items="pzgl.wl9005.headers"
                             :data="pzgl.wl9005.data"
                             :upload="uploadParams"
                             name="wl9005"
                >
                    <template slot="wl9005_moban">
                        <u style="color:#66b1ff;cursor:pointer;" @click="downWl9005">下载物料字段填写模板</u>
                    </template>
                    <template slot="wl9005_wlz" slot-scope="scope">
                        <el-select v-model="scope.data.wlz"
                                   :size="pzgl.size.input"
                                   filterable
                                   remote
                                   clearable
                                   :remote-method="wl9005queryWlz"
                                   placeholder="输入关键字搜索"
                        >
                            <el-option v-for="(option,index) in scope.item.options"
                                       :key="index"
                                       :label="option.label"
                                       :value="option.value"
                            ></el-option>
                        </el-select>
                    </template>
                </data-editor>
            </div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="pzgl.wl9005.show=false" :size="pzgl.size.button">取消</el-button>
                <el-button type="primary"
                           @click="save9005"
                           :size="pzgl.size.button"
                           :loading="pzgl.btnLoading"
                >保存</el-button>
            </span>
        </el-dialog>
        <el-dialog title="拆分物料导入"
                   :visible.sync="pzgl.wl9006.imp.show"
                   width="70%"
                   top="5vh"
                   :destroy-on-close="true"
                   :close-on-click-modal="false"
                   :modal="true"
                   append-to-body
        ><el-row :gutter="30">
            
        </el-row>
            <el-row :gutter="30">
                <el-col class="wl9006-item">
                    <el-link type="primary"
                             :size="pzgl.size.button"
                             @click="downTemp9006"
                    >下载导入模板</el-link>
                    
                </el-col>

                
                <td>拆分物料成本</td><td><el-input v-model="pzgl.wl9006.hjcbsz" type="number"></el-input></td>
                
                <el-col class="wl9006-item">
                    <el-link :underline="false" type="primary">{{pzgl.wl9006.imp.fileName}}</el-link>
                    <el-link :underline="false" type="warning">...{{pzgl.wl9006.imp.percent.text}}</el-link>
                    <el-progress :percentage="pzgl.wl9006.imp.percent.value"></el-progress>
                </el-col>
                <el-col class="wl9006-item">
                    <el-link :underline="false" type="danger">{{pzgl.wl9006.imp.error}}</el-link>
                </el-col>
                <el-col :span="24">
                    <el-table ref="imp9006Table"
                              :data="pzgl.wl9006.imp.data"
                              width="100%"
                              height="30vh"
                              :size="pzgl.size.table"
                              border
                              stripe
                    >
                        <el-table-column type="index" width="50" label="序号" align="center">
                        </el-table-column>
                        <el-table-column v-for="(head,index) in pzgl.wl9006.imp.header"
                                         :key="index"
                                         :label="head.label"
                                         :prop="head.field"
                                         :show-overflow-tooltip="true"
                        >
                        </el-table-column>
                    </el-table>
                </el-col>
                <el-col :span="12" class="wl9006-item wl9006-text-right">
                    <el-upload ref="excel9006"
                               :auto-upload="false"
                               accept=".xls,.xlsx"
                               :on-change="changeExcel9006"
                               :show-file-list="false"
                               action="#"
                               style="margin-bottom: 1em;"
                    >
                    

                        <el-button type="warning"
                                   :size="pzgl.size.button"
                                   :loading="pzgl.wl9006.imp.loading"
                        >选择文件</el-button>
                    </el-upload>
                </el-col>
                <el-col :span="12" class="wl9006-item">
                    <el-button type="success"
                               :size="pzgl.size.button"
                               :disabled="pzgl.wl9006.imp.percent.value<100"
                               :loading="pzgl.wl9006.imp.loading"
                               @click="save9006"
                    >提交数据</el-button>
                </el-col>
            </el-row>
        </el-dialog>

        <select-dialog title="拆分物料"
                       :show="pzgl.dbwl.show"
                       :showSearch="false"
                       :showPage="false"
                       :search="searchDbwl"
                       :searchInput="searchInputDbwl"
                       :header="pzgl.dbwl.header"
                       :single="false"
                       @close="closeDbwl"
                       @confirm="saveDbwl"
                       :confirmDisabled="isConfirmDisabled"




        ></select-dialog>

        <select-dialog title="拆分数量"
                       :show="pzgl.cfwl.show"
                       :showSearch="false"
                       :showPage="false"
                       :search="searchCfwl"
                       :header="pzgl.cfwl.header"
                       :single="false"
                       @close="closeCfwl"
                       @confirm="saveCfwl"
                       :selected="selectedItems"
                       :confirmDisabled="isCfConfirmDisabled"
        ></select-dialog>
        <select-dialog title="整机数据"
                       :show="pzgl.zjwl.show"
                       :showSearch="false"
                       :showPage="false"
                       :search="searchZjwl"
                       :header="pzgl.zjwl.header"
                       :single="false"
                       @close="closeZjwl"
                       showCancelButton =false

        ></select-dialog>
        <!--右键菜单-->
        <el-card
                v-show="pzgl.menu.show"
                class="pzglMenu"
                :style="`left:${pzgl.menu.x}px;top:${pzgl.menu.y}px;`"
        >
            <el-row>
                <el-col class="menuItem" v-for="(item,action) in pzgl.menu.items" :key="action">
                    <el-link :icon="item.icon"
                             :disabled="item.disabled"
                             @click="menuAction(action);"
                    >{{item.label}}</el-link>
                </el-col>
            </el-row>
        </el-card>
        <slot :data="pzgl"></slot>
    </div>
</template>

<script>
    import axios from "../../utils/http";
    import {ccservice as cs} from "../../utils/ccservice";
    import {fccopen as fco} from "../../utils/fccopen";
    import {fengerUtils as fus} from "../../utils/fengerUtils";
    import dataEditor from "../../utils/common/dataEditor";
    import selectDialog from "../../utils/common/selectDialog"

    export default {
        name: "batchEditPzgl",
        components: {
            dataEditor,
            selectDialog,
        },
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
                ///自定义data开始
                showLog: false,
                test:{
                    show:false,
                    logs:[],
                },
                wlztoptions: [
                    { value: '未发货', label: '未发货' },
                    { value: '已发货', label: '已发货' },
                    { value: '所有', label: '所有' },
                ],
                isButtonDisabled:false,
                isConfirmDisabled:false,
                isCfConfirmDisabled:false,
                pzgl:{
                    loading:true,
                    size:{
                        input:"small",
                        table:"small",
                        button:"small"
                    },
                    ccObject:{
                        ownerid:"",
                        createbyid:"",
                        lastmodifybyid:""
                    },
                    showDel:false,
                    xmid:"a0120239A3F7CBB1zPci",
                    xmxx:{},
                    isXmjl:false,
                    userId:"",
                    userInfo:{},
                    pasteText:"",
                    pasteTarget:"",
                    htbhIndex:-1,
                    sort:{
                        base:"order by wlsx<>'分包',wlsx<>'项目物料',wlsx<>'整机',wlsx<>'培训'",
                        order:[],
                    },
					total:0,
                    page:{
                        size:300,
                        current:1
                    },
                    menu: {
                        index:-1,
                        data: null,
                        show: false,
                        x: 0,
                        y: 0,
                        items: {
                            bgcx: {
                                label: "变更查询",
                                icon: "el-icon-search",
                                disabled: true,
                            },
                            xgfb: {
                                label: "修改分包",
                                icon: "el-icon-edit",
                                disabled: true,
                            },
                            wlcf: {
                                label: "物料拆分",
                                icon: "el-icon-document-copy",
                                disabled: true,
                            },
                            delete:{
                                label:"删除此行",
                                icon:"el-icon-delete",
                                disabled: true,
                            }
                        },
                    },
                    bgjg:"成本增加",
                    bgcxbgjg:"核价不变",
                    keyword:{
                        name:"",
                        wlbh:"",
                        htbh:"",
                        wlzt:"未发货"
                    },
                    changeFileds:["sl","bgsl","pc","sfct",'jhccrq','fatsj','ctdd','ctsj','sjsj','bcbgwlbs',"ctpc","plbchno",],
                    data1:[
                        {
                            type:"data",
                            id:"abc123",
                            order:1,
                            name:"示例物料名称1",
                            wlbh:"WLBM000001",
                            sl:10,
                            bgsl:0,
                            bghsl:10,
                            htbh:"HTBH-001",
                            wlxqrq:"2023-05-23",
                            jhccrq:"2023-05-23",
                            xmccrq:"2023-05-23",
                            pc:"一批次",
                            dw:"块",
                            spzt:"未审批"
                        }
                    ],
                    data:[],
                    select:{},
                    empty:{
                        name:"autocomplete",
                        wlbh:"text",
                        sl:"text",
                        wlzcb:"text",
                        bghsl:"text",
                        htbh:"select",
                        cpx:"select",
                        sfbj:"text",
                        wlxqrq:"text",
                        jhccrq:"text",
                        xmccrq:"text",
                        spzt:"text",
                        dw:"text",
                        rksj:"text",
                        cglx:"text",
                        frgdt:"text",
                        sccj:"text",
                        ybxh:"text",
                        jscs:"text",
                        ctdd:"text",
                        wlzt:"text",
                        sfyx:"text",
                        fhsl:"text",
                        wfhsl:"text",
                        fyzt:"text",
                        sfct:"select",
                        wlzcbnew:"text",
                        ysj:"text",
                        pzbjsxhbm:"text",
                        sjbm:"text",
                        gcyxxx:"text",
                        gcwlcgzt:"text",
                    },
                    current:-1,
                    header:[
                        {
                            field:"name",
                            title:"物料名称",
                            width:200,
                            sortable:true,
                        },
                        {
                            field:"wlbh",
                            title:"物料编码",
                            width:95,
                            sortable:true,
                        }/*,
                        {
                            field:"spzt",
                            title:"审批状态",
                            classname:"center"
                        }*/,
                        {
                          field:"sjbm",
                          title:"技术型号",
                          width:95,
                          classname:"center",
                        },
                        {
                            field:"htbh",
                            title:"合同编号",
                            width:180,
                            classname:"center",
                            isSelect:true,
                        },
                        {
                            field:"cpx",
                            title:"产品线",
                            width:150,
                            isSelect:true,
                        },
                        {
                            field:"pc",
                            title:"批次",
                            classname:"center",
                            isSelect:true,
                            width:130
                        },
                        {
                            field:"sfct",
                            title:"是否成套",
                            classname:"center",
                            isSelect:true,
                            width:100,
                        },
                        
                        {
                            field:"hetsl",
                            title:"合同数量",
                            width:70,
                            classname:"center"
                        },
                        {
                            field:"sl",
                            title:"当前数量",
                            width:80,
                            classname:"center"
                        },
                        {
                            field:"bgsl",
                            title:"变更数量",
                            classname:"center"
                        },
                        {
                            field:"bghsl",
                            title:"变更后数量",
                            width:90,
                            classname:"center"
                        },
                        {
                            field:"bgcx",
                            title:"变更查询",
                        },
                        {
                            field:"jhccrq",
                            title:"计划出厂日期",
                            classname:"center",
                            width:120
                        },
                        {
                            field:"wzdhrqnew",
                            title:"要求物资到货日期",
                            classname:"center",
                            width:120
                        },
                        {
                            field:"gjwlsj",
                            title:"物料挂接日期",
                            classname:"center",
                            width:120
                        },
                        {
                            field:"rksl",
                            title:"入库数量"
                        },
                        {
                            field:"ENMNG",
                            title:"提货数"
                        },
                        {
                            field:"fhsl",
                            title:"已申请发货数量"
                        },
                        // {
                        //   field:"wfhsl",
                        //   title:"未发货数量",
                        //   width:90,
                        //   classname:"center"
                        // },
                        {
                            field:"wlzt",
                            title:"发货状态"
                        },
                        {
                            field:"wlxqrq",
                            title:"采购申请创建参考日期",
                            classname:"center",
                            width:120
                        },
                        {
                            field:"frgdt",
                            title:"采购下达时间",
                            width:120
                        },
                        {
                            field:"cgzq",
                            title:"采购周期（天）",
                            classname:"center",
                            width:120,
                        },
                        {
                            field:"wlzcbnew",
                            title:"非标物资成本(单价)",
                            width:100,
                            classname:"center"
                        },
                        {
                            field:"wlzcb",
                            title:"物料总成本",
                            width:100,
                            classname:"center"
                        },
                        {
                            field:"ysj",
                            title:"预算价（单价）",
                            width:100,
                            classname:"center"
                        },
                        // {
                        //     field:"wlsycb",
                        //     title:"物料剩余成本",
                        //     width:100,
                        //     classname:"center"
                        // },
                        {
                            field:"ybxh",
                            title:"型号"
                        },
                        {
                            field:"jscs",
                            title:"技术参数"
                        },
                        {
                            field:"dw",
                            title:"单位",
                        },
                        
                        {
                            field:"fatsj",
                            title:"FAT日期",
                            classname:"center",
                            width:150
                        },
                        {
                            field:"sfbj",
                            title:"是否备件",
                            width:150,
                            classname:"center",
                        },
                        {
                            field:"gcyxxx",
                            title:"优选信息",
                            width:80,
                            classname:"center"
                        },
                        {
                            field:"gcwlcgzt",
                            title:"工厂特定的物料状态",
                            width:90,
                            classname:"center"
                        },
                        {
                          field: "kcqk",
                          title: "库存属性",
                          width: 110,
                          classname: "center",
                        },
                        {
                          field: "cgsqxx",
                          title: "采购申请信息",
                          width: 130,
                          classname: "center",
                        },
                        {
                          field: "ylbh",
                          title: "预留编号",
                          width: 130,
                          classname: "center",
                        },
                        
                        {
                            field:"wlsx",
                            title:"物料属性",
                            width:100,
                            classname:"center"
                        }
                    ],
                    pc:[
                        {
                            label:"一批次",
                            value:"一批次"
                        },{
                            label:"二批次",
                            value:"二批次"
                        },{
                            label:"三批次",
                            value:"三批次"
                        },{
                            label:"暂不采购",
                            value:"暂不采购"
                        }
                    ],
                    options:{
                        sfct:["成套","非成套"],
                        htbh:[],
                        cpx:[]
                        // kcsx: ["9999","其他"]
                    },
                    ////产品物料
                    wl:{
                        show:false,
                        header:[
                            {
                                field:"name",
                                title:"物料名称"
                            },
                            {
                                field:"cpdm",
                                title:"物料编码"
                            },
                            {
                                field:"normt",
                                title:"型号",
                            },
                            {
                                field:"pzbjsxhbm",
                                title:"技术型号"
                            },
                            {
                                field:"jsxhyxj",
                                title:"技术型号优先级"
                            },
                            {
                                field:"cglx",
                                title:"采购类型",
                            },
                            {
                                field:"sfyx",
                                title:"是否优选",
                            },
                            // {
                            //     field:"werks",
                            //     title:"工厂编码",
                            // },
                            {
                                field:"vendor",
                                title:"生产厂家",
                            },
                            {
                                field:"groes",
                                title:"大小/量纲",
                            },
                        ],
                        data:[],
                        keyword:"",
                        select:[],
                        radio:-1,
                        total:0,
                        page:{
                           size:200,
                           current:1
                        },
                        //物料转配置管理数据
                        wl2pzgl:{
                            id:{
                                pzgl:"ProductId",
                                defVal:"",
                            },
                            name:{//物料属性
                                pzgl:"name",//配置管理属性
                                defVal:"",//默认值
                            },
                            kcqk:{
                                pzgl:"kcqk",
                                defVal:"",
                            },
                            cpdm:{
                                pzgl:"wlbh",
                                defVal:"",
                            },
                            sl:{
                                pzgl:"sl",
                                defVal:0,
                            },
                            vrkme:{
                                pzgl:"dw",
                                defVal:""
                            },
                            dw:{
                                pzgl:"dw",
                                defVal:""
                            },
                            cglx:{
                                pzgl:"cglx",
                                defVal:""
                            },
                            sfyx:{
                                pzgl:"sfyx",
                                defVal:""
                            },
                            bzjg:{
                                pzgl:"bzjg",
                                defVal:"",
                            },
                            werks:{
                                pzgl:"gcbm",
                                defVal:"",
                            },
                            vendor:{
                                pzgl:"sccj",
                                defVal:"",
                            },
                            groes:{
                                pzgl:"jscs",
                                defVal:"",
                            },
                            normt:{
                                pzgl:"ybxh",
                                defVal:"",
                            },
                            jhjhsj:{
                                pzgl:"jhjhsj",
                                defVal:"",
                            },
                            webaz:{
                                pzgl:"shsj",
                                defVal:"",
                            },
                            wlsx:{
                                pzgl:"wlsx",
                                defVal:"",
                            },
                            fbjg:{
                                pzgl:"fbjg",
                                defVal:"",
                            },
                            fbsm:{
                                pzgl:"fbsm",
                                defVal:"",
                            },
                            cgzz:{
                                pzgl:"cgz",
                                defVal:"",
                            },
                            zxsj:{
                                pzgl:"zxsj",
                                defVal:"",
                            },
                            wgbez:{
                                pzgl:"sblx",
                                defVal:"",
                            },
                            shclsj:{
                                pzgl:"cgzq",
                                defVal:"",
                            },
                            pzbjsxhbm:{
                                pzgl:"sjbm",
                                defVal:"",
                            },

                        }
                    },
                    btnLoading:false,
                    sp:{
                        show:false,
                        approved:false
                    },
                    file:{
                        action:"",
                        params:{
                            fileName:"",
                            groupid:"",
                            libid:"",
                            parentid:"",
                            isFromEmail:""
                        },
                        headers:{
                            Accesstoken:""
                        }
                    },
                    ////变更查询
                    bgcx:{
                        file:{
                            action:"",
                            params:{
                                fileName:"",
                                groupid:"",
                                libid:"",
                                parentid:"",
                                isFromEmail:""
                            },
                            headers:{
                                Accesstoken:""
                            }
                        },
                        options:["设计变更","采购问题","自产品缺陷问题","客户无法签订合同",
                            "项目管理问题","物资借用","自产品停产替换（批量处理）","灵活用工","二次下发"],
                        items:[
                            [
                                {
                                    label:"当前里程碑",
                                    field:"dqlcb",
                                    readonly:true
                                },
                                {
                                    label:"当前里程碑日期",
                                    field:"dqlcbrq",
                                    readonly:true
                                },
                                {
                                    label:"项目经理",
                                    field:"xmjlmc",
                                    readonly:true
                                },
                            ],
                            [
                                {
                                    label:"变更原因选项",
                                    field:"bgyy",
                                },
                                {
                                    label:"变更原因说明",
                                    field:"bgyysm",
                                },
                                {
                                    label:"附件(变更单等)",
                                    field:"fj",
                                },
                            ]
                        ],
                        data:{
                            fqrxm:"",
                            fqrcybh:"",
                            sszz:"",
                            lsh:"系统自动生成",
                            fqsj:"",
                            xmbh:"",
                            xmbm:"",
                            xmmc:"",
                            ywlx:"",
                            htbh:"",
                            xmssgs:"",
                            gljyxmh:"",
                            xmzt:"",
                            dqlcb:"",
                            xmjl:"",
                            xmjlmc:"",
                            dqlcbrq:"",
                            xsjl:"",
                            qybm:"",
                            fj:"",
                            bgyy:"",
                            bgyysm:"",
                        },
                        history:{
                            show:false
                        }
                    },
                    ////分包
                    fb:{
                        title:"新增分包",
                        show:false,
                        items:[
                            [
                                {
                                    label:"分包名称",
                                    field:"name",
                                    type:"select",
                                    required:true,
                                    options:[
                                        {
                                            label:'安装材料分包',
                                            value:'安装材料分包',
                                        },
                                        {
                                            label:'监控系统分包',
                                            value:'监控系统分包',
                                        },
                                        {
                                            label:'盘柜分包',
                                            value:'盘柜分包',
                                        },
                                        {
                                            label:'大屏分包',
                                            value:'大屏分包',
                                        },
                                        {
                                            label:'智能前端分包',
                                            value:'智能前端分包',
                                        },
                                        {
                                            label:'仪表箱分包',
                                            value:'仪表箱分包',
                                        },
                                        {
                                            label:'仪表墙分包',
                                            value:'仪表墙分包',
                                        },
                                        {
                                            label:'操作台分包',
                                            value:'操作台分包',
                                        },
                                        {
                                            label:'光纤熔接',
                                            value:'光纤熔接',
                                        },
                                        {
                                            label:'维修分包',
                                            value:'维修分包',
                                        },
                                        {
                                            label:'安装费分包',
                                            value:'安装费分包',
                                        },
                                        {
                                            label:'安装补税差分包',
                                            value:'安装补税差分包',
                                        },
                                        {
                                            label:'组态调试分包',
                                            value:'组态调试分包',
                                        },
                                        {
                                            label:'维修分包',
                                            value:'维修分包',
                                        },
                                        {
                                            label:'设计服务分包',
                                            value:'设计服务分包',
                                        },
                                        {
                                            label:'关联交易-分包料',
                                            value:'关联交易-分包料',
                                        },
                                        {
                                            label:'关联交易-分包费',
                                            value:'关联交易-分包费',
                                        },
                                    ],
                                },
                                {
                                    label:"分包价格（不含税）元",
                                    field:"fbjg",
                                    type:"number"
                                },
                                {
                                    label:"开始执行时间",
                                    field:"zxsj",
                                    type:"date"
                                },
                            ],
                            [
                                {
                                    label:"是否立即采购",
                                    field:"sfljcg",
                                    type:"select",
                                    required:true,
                                    show:true,
                                    options:[
                                        {
                                            value:"是",
                                            label:"是"
                                        },
                                        {
                                            value:"否",
                                            label:"否"
                                        },
                                    ],
                                },
                                {
                                    label:"币种",
                                    field:"currency",
                                    type:"select",
                                    show:false,
                                    options:[
                                        {
                                            label:"人民币",
                                            value:"CNY",
                                        }
                                    ],
                                },
                                {
                                    label:"税率",
                                    field:"slv",
                                    type:"select",
                                    options:[
                                        {
                                            label:"3%",
                                            value:"3%",
                                        },
                                        {
                                            label:"6%",
                                            value:"6%",
                                        },
                                        {
                                            label:"9%",
                                            value:"9%",
                                        },
                                        {
                                            label:"13%",
                                            value:"13%",
                                        },
                                    ],
                                },
{
                label: "流水号",
                field: "lshs",
                type: "select",
                required: true,
                show:true,
                options: [],
              },
                            ],
                            [
                                {
                                    label:"分包说明（附件）分包文件按照原流程下发至受控平台",
                                    field:"fbsm",
                                    type:"file",
                                    required:false,
                                },
                                {
                                    label:"备注",
                                    field:"bz",
                                    type:"text",
                                    required:false,
                                },
                            ],
                            
                        ],
                        empty:{
                            name:"",
                            fbjg:"",
                            zxsj:"",
                            cgz:"",
                            currency:"",
                            wlz:"",
                            cbys:"",
                            fbsm:"",
                            fbsmList:[],
                            xmxx:"",
                            createbyid:"",
                            ownerid:"",
                            lastmodifybyid:"",
                            sl:"0",
                            bgsl:"1",
                            bghsl:"1",
                            slv:"",
                            spzt:"未审批",
                            sfljcg:"否",
                            bz:"",
                            lshs: "",
                        },
                        data:{
                            name:"",
                            fbjg:"",
                            zxsj:"",
                            cgz:"",
                            currency:"",
                            wlz:"",
                            cbys:"",
                            fbsm:"",
                            fbsmList:[],
                            xmxx:"",
                            createbyid:"",
                            ownerid:"",
                            lastmodifybyid:"",
                            sl:"0",
                            bgsl:"1",
                            bghsl:"1",
                            slv:"",
                            spzt:"未审批",
                            sfljcg:"否",
                            bz:"",
                            lshs: "",                        
                            },
                        fileList:[],
                    },
                    ////变更物料
                    bgwl:[],
                    dataOption:{
                        fb:{
                            cgz:[],
                            wlz:[],
                            cbys:[]
                        }
                    },
                    wl9005:{
                        show:false,
                        data:{
                            name:"",
                            ybxh:"",
                            gg:"",
                            jhjhsj:"",
                            xjdfj:"",
                            wlz:"",
                            ryj:"",
                        },
                        orders:["name","moban","ybxh","wlz","ryj","gg","jhjhsj","xjdfj",],
                        headers:{
                            name:{
                                label:"物料名称",
                                type:"text",
                                span:17,
                                maxlength:20,
                                showLength:true,
                                required:true,
                            },
                            moban:{
                                label:"物料字段填写模板",
                                type:"custom",
                                required:false,
                                span:8,
                            },
                            ybxh:{
                                label:"型号",
                                type:"text",
                                span:8,
                                maxlength:18,
                                showLength:true,
                                required:true,
                            },
                            wlz:{
                                label:"物料组",
                                type:"custom",
                                span:8,
                                required:true,
                                error:"请选择物料组",
                                options:[],
                            },
                            ryj:{
                                label:"软硬件",
                                type:"select",
                                span:8,
                                error:"请选择软硬件",
                                required:true,
                                options:[
                                    {
                                        label:"硬件",
                                        value:"V001",
                                    },
                                    {
                                        label:"软件",
                                        value:"V002",
                                    },
                                ],
                            },
                            gg:{
                                label:"规格",
                                type:"text",
                                span:8,
                                maxlength:32,
                                showLength:true,
                                required:true,
                            },
                            jhjhsj:{
                                label:"采购周期",
                                type:"text",
                                span:8,
                                readonly:true,
                                required:false,
                            },
                            xjdfj:{
                                label:"询价单附件",
                                type:"file",
                                span:8,
                                readonly:true,
                            },
                        },
                    },
                    wl9006:{
                        show:false,
                        imp:{
                            show:false,
                            columns:[
                                {
                                    key:"cpdm",
                                    header:"物料编码",
                                },
                                {
                                    key:"name",
                                    header:"物料名称",
                                },
                                {
                                    key:"sl",
                                    header:"数量",
                                },
                                {
                                    key:"ysj",
                                    header:"预算价",
                                },
                            ],
                            header:[
                                {
                                    field:"cpdm",
                                    label:"物料编码",
                                },
                                {
                                    field:"name",
                                    label:"物料名称",
                                },
                                {
                                    field:"sl",
                                    label:"数量",
                                },
                                {
                                    field:"matkl",
                                    label:"物料组编码",
                                },
                                {
                                    field:"ysj",
                                    label:"预算价",
                                },
                                {
                                    field:"cb",
                                    label:"成本",
                                },
                                
                                {
                                    field:"normt",
                                    label:"型号",
                                },
                                {
                                    field:"vendor",
                                    label:"生产厂家",
                                },
                                {
                                    field:"groes",
                                    label:"大小/量纲",
                                },
                            ],
                            percent:{
                                value:0,
                                text:"",
                            },
                            data:[],
                            hjcbsz:null,
                        },
                        header:[
                            {
                                field:"name",
                                label:"物料名称",
                                readonly:true,
                            },
                            {
                                field:"cpdm",
                                label:"物料编码",
                                readonly:true,
                            },
                            {
                                field:"cb",
                                label:"成本",
                                readonly:true,
                            },
                            {
                                field:"sl",
                                label:"数量",
                                readonly:false,
                                type:"input",
                                elType:"number",
                            },
                            {
                                field:"normt",
                                label:"型号",
                                readonly:true,
                            },
                            {
                                field:"beskz",
                                label:"采购类型",
                                readonly:true,
                            },
                            {
                                field:"sfyx",
                                label:"是否优选",
                                readonly:true,
                            },
                            {
                                field:"vendor",
                                label:"生产厂家",
                                readonly:true,
                            },
                            {
                                field:"groes",
                                label:"大小/量纲",
                                readonly:true,
                            },
                        ],
                        parent:{},
                    },
                    dbwl:{
                        show:false,
                        parent:{},
                        header:[
                            {
                                field:"name",
                                label:"物料名称",
                                readonly:true,
                            },
                            {
                                field:"cpdm",
                                label:"物料编码",
                                readonly:true,
                            },
                            {
                                field:"pzbjsxhbm",
                                label:"技术型号编码",
                                readonly:true,
                            },
                            {
                                field:"normt",
                                label:"型号",
                                readonly:true,
                            },
                            {
                                field:"groes",
                                label:"规格",
                                readonly:true,
                            },
                            {
                                field:"sl",
                                label:"数量",
                                readonly:true,
                                type:"input",
                                elType:"number",
                            },
                            {
                                field:"dw",
                                label:"单位",
                                readonly:true,
                            },
                            {
                                field:"wlz",
                                label:"物料组",
                                readonly:true,
                            },
                            {
                                field:"sllx",
                                label:"数据类型",
                                readonly:true,
                            },
                        ],

                    },
                    cfwl:{
                        show:false,
                        parent:{},
                        header:[
                            {
                                field:"name",
                                label:"物料名称",
                                readonly:true,
                            },
                            {
                                field:"wlbh",
                                label:"物料编码",
                                readonly:true,
                            },
                            {
                                field:"sjbm",
                                label:"技术型号",
                                readonly:true,
                            },
                            {
                                field:"sl",
                                label:"数量",
                                readonly:true,
                            },
                            {
                                field:"cfsl",
                                label:"拆分数量",
                                readonly:false,
                                type:"input",
                                elType:"number",
                            },
                            {
                                field:"pc",
                                label:"批次",
                                readonly:true,
                            },
                            {
                                field:"fhsl",
                                label:"已发货数量",
                                readonly:true,
                            },
                            {
                                field:"enmng",
                                label:"提货数",
                                readonly:true,
                            },
                            {
                                field:"ylbh",
                                label:"预留信息",
                                readonly:true,
                            },
                            {
                                field:"cgzt",
                                label:"采购状态",
                                readonly:true,
                            }
                            
                        ],
                        data:[],
                    },
                    zjwl:{
                        show:false,
                        parent:{},
                        header:[

                            {
                                field:"material",
                                label:"物料号",
                                readonly:true,
                            }, 
                            {
                                field:"wlms",
                                label:"物料描述",
                                readonly:true,
                            },
                            {
                                field:"req_quan",
                                label:"需求量",
                                readonly:true,
                            },
                            {
                                field:"base_uom",
                                label:"基本计量单位",
                                readonly:true,
                            },
                            {
                                field:"withdrawn_quantity",
                                label:"提货数",
                                readonly:true,
                            }
                            
                        ],

                    },
                },
                //自定义data结束
                fullscreenLoading: false,
                componentInfo: {
                    component: "batch_edit_pzgl-component",
                    // 按钮
                    compName: "批量修改配置管理",
                    icon: "#icon-anniu",
                    sort: 1,
                    bizType: "组件类型",
                    compDesc: "批量修改配置管理数量",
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
                    username:"lijun1@cloudcc.com",
                    password:"cloudcc2022",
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
            this.myconsole().log(res)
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
                        type: "input"
                    },
                    password: {
                        lable: "管理员密码",
                        type: "input"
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
                    this.myconsole().log("elePropObj",newObj, oldObj);
                },
                immediate: true,
                deep: true
            },
            "pzgl.data": {
                handler(arr, old) {
                    this.myconsole().log("pzgl.data",arr, old);
                    for(let item of arr){
                        if(item.bgsl){
                            item.bghsl=item.sl*1+item.bgsl*1;
                        }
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
            if(location.hostname=="localhost"){
                this.showLog=true;
            }
            this.pasteListener();
            fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
            if(fus.isLocal()){
                this.showLog=true;
            }
            window.fengerVue=this;
            this.loadPzgl(()=>{
                this.pzgl.data;
            },1);
        },
        mounted() {
            if (this.$Components.get("editMode") == "edit") {
                // 编辑模式不触发
                return;
            }
            let myMounted = eval("(false || " + this.eleEventObj.myMounted + ")");
            myMounted(this);
            //cs.beginTest();
            cs.trace=true;
            this.pzgljzdy();
            
        },
        destroyed() {
            let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
            myDestroyed(this);
        },
        methods: {
          tableRowClassName({row, rowIndex}) {
            //    console.log(row.name);
            //    console.log(rowIndex);
            //    let wzdhrq=row.wzdhrq;
            // //    let isgq=false;
            //    if(wzdhrq!=null)
            //     {
            //       const currentDate = new Date();
            //        const compareDate = new Date(wzdhrq);
            //     //    if(compareDate < currentDate)
            //     //    {
            //     //       isgq=true;
            //     //    }
            //     //    console.log(rowIndex+1+" "+row.name+"isgq="+isgq);
            //     }     
               //优选信息为禁选，禁止采购显示红色
                // if( row.wlzt!=null&&row.wlzt!='已发货' && row.gcyxxx!=null&&row.gcyxxx=="禁选" && row.gcwlcgzt!=null&&row.gcwlcgzt=='禁止采购')
                if(row.wlzt!='已发货' && row.sl!=null&& (row.sl>0 || (row.sl == 0 && row.bgsl!=null && row.bgsl > 0)) && row.gcwlcgzt!=null&&row.gcwlcgzt=='禁止采购')
               {
                   console.log(row.name);
                    console.log(rowIndex+1);
                   return 'row-red';
               }
            //    else if(isgq)
            //    {
            //       return 'row-yellow1';
            //    }
                    },
                    isFbjgReadonly(item) {
                        if (!item || item.field !== 'fbjg') return false;
                        const title = this.pzgl && this.pzgl.fb && this.pzgl.fb.title ? this.pzgl.fb.title : '';
                        const editing = title.indexOf('修改') > -1;
                        const sl = this.pzgl && this.pzgl.fb && this.pzgl.fb.data && this.pzgl.fb.data.sl !== undefined ? Number(this.pzgl.fb.data.sl) : null;
                        return editing && (sl == 1 || sl == 1.0 );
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
                        resetAxios() {
            return {
              postLight(url, params) {
                // console.log(url);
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
            csChangerFco(){
                return {
                    executeSql:{
                        cqlQuery(table,sql){
                            return new Promise((resolve)=>{
                                let data=fco.open().select().from(table).sql(sql);
                                resolve({data});
                            });
                        }
                    },
                    openCall(className,methodName,params){
                        return fco.callJava().class(className).method(methodName).params().string(params).send();
                    },
                };
            },
            loadPzgl(callback,current){
                let id=fus.getDetailId();

                fco.open().log().vue("batchEditPzgl").step('项目').step('配置管理').id(id).create();
                if(id){
                    this.myconsole().warn("loadPzgl.detailId.product",typeof(id),id);
                    this.pzgl.xmid=id;
                }else{
                    id=this.pzgl.xmid;
                    this.myconsole().warn("loadPzgl.detailId.test",typeof(id),id);
                }
                let userId=fus.getUserId();
                if(userId==""){
                    userId="0052022C312B2C9XDI7v";
                    this.myconsole().warn("loadPzgl.userId",userId);
                }
                this.pzgl.userId=userId;
                this.pzgl.ccObject.ownerid=userId;
                this.pzgl.ccObject.createbyid=userId;
                this.pzgl.ccObject.lastmodifybyid=userId;
                current= current||1;
                let size=this.pzgl.page.size;

                

                let keyword=this.pzgl.keyword;
                let otherWhere="";
                for(let col in keyword){
                    if(keyword[col]!="" && col !='wlzt'){
                        otherWhere+=` and ${col} like '%${keyword[col]}%' `;
                    }
                    if(col =='wlzt' && keyword[col]!="" && keyword[col] =="已发货"){
                        otherWhere+=` and wlzt = '已发货' `;
                    }
                    if(col =='wlzt' && keyword[col]!="" && keyword[col] =="未发货"){
                        otherWhere+=` and (wlzt is null or wlzt != '已发货') `;

                    }
                    if(col =='pc' &&   keyword[col] =="暂不采购"){
                        otherWhere+=` and (pc = '暂不采购' || pc = '' || pc is null ) `;

                    }

                }
                if(this.pzgl.sort.order.length==0){
                    this.pzgl.sort.order=[this.pzgl.sort.base,"pc,cpx,wlzt desc","name"];
                }
                let orderby=this.pzgl.sort.order.join();
                let header=this.pzgl.header;
                let that=this;

                

                let query=async ()=>{
                    if(cs.noLogin()){
                        console.log("cslogin",this.elePropObj.username,this.elePropObj.password);
                        await cs.login(this.elePropObj.username,this.elePropObj.password);
                    }

                    cs.executeSql
                    .cqlQuery("pzgl",`select count(pzgl.id) total  from pzgl   where xmxx='${id}' and ifnull(zjbm,'')='' and ((wlsx != '项目物料' and wlsx != '分包') or  (wlsx = '分包'  and  (sl<>0 or (sl=0 and bgsl is not null))) or (wlsx = '项目物料' and wlbh !='D000000959'   and  (sl<>0 or (sl=0 and bgsl is not null))))  and is_deleted=0  ${otherWhere}     `)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.total=arr[0].total;
                    });

                    //黄同鑫增加配置管理加载时，调用方法
                    // cs.openCall("Pzglsave","queryCgsq",[id]);
                    //cs.openCall("Pzglsave","updatePZGLList",[id]);
                    that.getUploadAction();
                    await cs.executeSql
                        .cqlQuery("pzgl",`select pzgl.*,gcwlbm,concat(rsnum,'/',rspos) as ylbh,concat(banfn,'/',bnfpo) as cgsqxx,case wlbh when '9000000006' then wlsycb else wlzcb end as wlzcbnew,if(rsnum is null or rsnum = '','',wzdhrq) as wzdhrqnew,case gcyxxx when '001' then '优选'  when '003' then '试用'  when '002' then '限选'  when '004' then '专属'  when '005' then '禁选' else '' end as gcyxxx,case  gcwlcgzt  when '01' then '禁止采购' when '02' then '禁止生产' when '03' then '允许采购' else '' end as gcwlcgzt     from pzgl left join (select  name gcwlbm,loggr gcyxxx,mmsta gcwlcgzt from wlgc where is_deleted ='0' and werks in (select werks xmwerks from xmxx where id ='${id}') and name in (select ifnull(sjbm,wlbh)  from pzgl where is_deleted ='0' and xmxx ='${id}' and wlbh !='9000000005' and wlbh !='9000000005' group by ifnull(sjbm,wlbh) )) a on a.gcwlbm= ifnull(sjbm,pzgl.wlbh)   where xmxx='${id}' and ifnull(zjbm,'')='' and ((wlsx != '项目物料' and wlsx != '分包') or  (wlsx = '分包'  and  (sl<>0 or (sl=0 and bgsl is not null))) or (wlsx = '项目物料' and wlbh !='D000000959'  and  (sl<>0 or (sl=0 and bgsl is not null))))  and is_deleted=0 ${otherWhere}    ${orderby} limit ${(current-1)*size},${size}`,1)
                        .then(function (data) {

                            let arr=data.data;
                            for(let a in arr){
                                if(!arr[a].spzt){
                                    arr[a].spzt="未审批";
                                }
                                arr[a].type="data";
                                arr[a].oldsl=arr[a].sl;
                                arr[a].oldlsh=arr[a].lshs;
                                //add by huangtongxin 2025.02.19
                                arr[a].oldbgsl = arr[a].bgsl || "";
                                arr[a].oldwlzcb = arr[a].wlzcb;
                                arr[a].oldsfct  = arr[a].sfct;
                                arr[a].oldpc=arr[a].pc;
                                arr[a].bghsl=arr[a].sl;
                                arr[a].oldcpx = arr[a].cpx;
                                arr[a].oldhtbh = arr[a].htbh;
                                arr[a].order=a*1+1;
                                let item=arr[a];
                                //默认成套
                                if(!item.sfct&&item.wlsx!="非标整机"){
                                    item.sfct="成套";
                                }
                                //物料属性为分包，变更查询以后的值都赋空
                                if(item.wlsx=="分包"){
                                    let found=false;
                                    for(let head of header){
                                        if(head.field=="dw"){
                                            found=true;
                                        }
                                        // if(head.field==')
                                        if(found && head.field!='wlsx'){
                                            item[head.field]="";
                                        }
                                    }
                                }
                                // that.setChildren(all,item);
                            }
                            that.formatData(arr);
                            for(let item of arr){
                                if(!item.plbchno){
                                    item.plbchno="";
                                }
                                if(!item.ctpc){
                                    item.ctpc="";
                                }
                                if(item.fpzgl){
                                    delete item.wlzcb;
                                }
                                that.setOldValue(item);
                            }
                            let cpxOptions=that.loadCpxOptions();
                            let xmxxidpd = that.pzgl.xmid;
                            if(xmxxidpd != "a01202470E7B8F3FNDm3")
                            {

                            
                            for(let i in arr){
                                // val==null||val==undefined
                                // if(arr[i].cpx==""||arr[i].cpx==null||arr[i].cpx==undefined)
                                // {
                                    that.pzgl.options['cpx'+i]=cpxOptions[arr[i].htbh];
                                    that.pzgl.htbhIndex=i;
                                // }
                                
                            }
                        }
                            //arr[25].spzt="审批中";
                            // if(fus.isLocal()){
                            //  
                            //    arr[0].wlsjlx="打包物料";
                            // }
                            that.pzgl.data=arr;
                            that.pzgl.loading=false;
                            if(callback){
                                callback();
                            }
                        });
                    that.loadBaseData();
                    that.isButtonDisabled=false;
                };
                query();
            },
            setOldValue(item){
                //需要记录旧值的属性
                let fields=this.pzgl.changeFileds;
                for(let f of fields){
                    item["old"+f]=item[f];
                }
            },
            dataIsChange(item){
                //判断数据值是否改变
                let changes=[];
                let fields=this.pzgl.changeFileds;
                for(let f of fields){
                    if(item["old"+f]!=item[f]){
                        changes.push(f);
                        this.myconsole().log("dataIsChange",f,`old：${item["old"+f]}，new：${item[f]}`);
                    }
                }
                return changes;
            },
            setChildren(items,parent){
                let zjbm=parent.wlbh;
                if(zjbm&&zjbm!=""){
                    for(let item of items){
                        if(item.zjbm==zjbm){
                            parent.hasChildren=true;
                        }
                    }
                }
            },
            showChildren(parent, treeNode, resolve){
                this.myconsole().log("treeNode",treeNode);
                let zjbm=parent.wlbh;
                if(zjbm&&zjbm!=""){
                    let xmid=this.pzgl.xmid;
                    //let userId=this.pzgl.userId;
                    let that=this;
                    cs.executeSql
                        .cqlQuery("pzgl",`select * from pzgl where
                        xmxx='${xmid}' and zjbm='${parent.wlbh}' and is_deleted=0`)
                        .then((data)=>{
                            let arr=data.data;
                            for(let a in arr){
                                if(!arr[a].spzt){
                                    arr[a].spzt="未审批";
                                }
                                arr[a].type="data";
                                arr[a].bghsl=arr[a].sl;
                                arr[a].id=parent.id+"-"+arr[a].id;
                                let item=arr[a];
                                item.isChild=true;
                            }
                            that.formatData(arr);
                            resolve(arr);
                        });
                }
            },
            setSelectable(row){
                return row.wlsx!="非标整机"&&(!row.isChild);
            },
            doSearch(){

                this.loadPzgl("",1);

            },
            formatData(data){
                let dateFormat=(val)=>{
                    if(val){
                        return this.dateFormat("yyyy-MM-dd",val);
                    }
                    return "";
                };
                let numberFormat=(val)=>{
                    if(val){
                        return val*1;
                    }
                    return val;
                };
                let format={
                    jhccrq:dateFormat,
                    wlxqrq:dateFormat,
                    xmccrq:dateFormat,
                    wzdhrq:dateFormat,
                    wzdhrqnew:dateFormat,
                    gjwlsj:dateFormat,
                    sl:numberFormat,
                    bghsl:numberFormat,
                    fatsj:dateFormat,
                };
                for(let item of data){
                    for(let f in item){
                        if(format[f]){
                            item[f]=format[f](item[f]);
                        }
                    }
                }
            },
            loadBaseData(){
                //let cs=this.csChangerFco();
                let xmid=this.pzgl.xmid;
                this.pzgl.bgcx.data={...this.pzgl.ccObject,bgyy:"",fj:"",lsh:"系统自动生成"};
                this.pzgl.bgcx.data.fqsj=this.dateFormat("yyyy-MM-dd HH:mm:ss",new Date());
                //另外：提交变更审批的时候，把项目的一二三级费用审核人，更新至变更查询的一二三级费用审核人，这个审批工作流会用到
                let xmxx2bgcx={xmjlfyshr:"yjfyshr",gcbjl:"ejfyshr",xmfyzsr:"sjfyshr",};
                let xmxxSql=`select xmxx.id as xmbh,xmxx.name as xmbm,xmxx.post1 as xmmc,xmxx.ZSD023_T as ywlx,contract.hetongbh as htbh,
                    xmxx.BUTXT as xmssgs,xmxx.gljyzxmh as gljyxmh,xmxx.INACT_J as xmzt,xmxx.dqlcb,xmxx.xmjl,activity,
                    ccuser.name as xmjlmc,xmxx.lcbfprq as dqlcbrq,xmxx.xsjl,xmxx.ZPS005 as qybm,xmxx.werks,
                    xmxx.xmjlfyshr,xmxx.gcbjl,xmxx.xmfyzsr,xmxx.vbukr,xmxx.ymxzbs
                    from xmxx
                    left join contract on contract.id=xmxx.hetong
                    left join ccuser on ccuser.id=xmxx.xmjl
                    where xmxx.id='${xmid}' and xmxx.is_deleted=0`;
                let open=fco.open();
                let data=open.select().from("xmxx").sql(xmxxSql);
                let xmxx=data[0];
                this.myconsole().log("loadBaeData.xmxx",data,xmxx);
                let me=fus.getUser();
                xmxx.xmjl=xmxx.xmjl||"";
                this.pzgl.isXmjl=(xmxx.xmjl==me.userId||me.profileId=="aaa000001"||fus.isLocal()||me.role=="2023DF0AF2DE06CeXcM0"||me.profileId=="aaa2023CD414E7DSC6Ik") && xmxx.dqlcb!="" && xmxx.dqlcb !=undefined  && xmxx.ymxzbs!="" && xmxx.ymxzbs !=undefined ;
                this.pzgl.xmxx=xmxx;
                for(let field in xmxx){
                    this.pzgl.bgcx.data[field]=xmxx[field];
                }
                for(let field in xmxx2bgcx){
                    let x2b=xmxx2bgcx[field];
                    if(!this.pzgl.bgcx.data[x2b]){
                        this.pzgl.bgcx.data[x2b]=xmxx[field];
                    }
                }

                let userId=this.pzgl.userId;
                let user=open.select().from("ccuser").id(userId);
                this.pzgl.userInfo=user;
                this.pzgl.bgcx.data.fqrxm=user.name;
                this.pzgl.bgcx.data.sszz=user.bmmc;
                this.pzgl.bgcx.data.xmssgs=xmxx.vbukr;
                this.pzgl.bgcx.data.xmdgsdm=xmxx.vbukr;

                cs.executeSql
                    .cqlQuery("ctjh",`select plbchno,ctpc,bz,xmccrq,fatjhksrq,ctdd,ctsj,sjsj from ctjh where xmxx='${xmid}' and ctpc is not null and is_deleted=0 and (xdzt='已提交' or xdzt='已修改未提交')`)
                    .then((data)=>{
                        let list=data.data;
                        for(let item of list){
                            let ctpc=item.ctpc;
                            if(item.bz){
                                ctpc+=`（${item.bz}）`;
                            }
                            item.label=ctpc;
                            item.value=ctpc;
                        }
                        list.push({label:"暂不采购",value:"暂不采购",ctpc:"",plbchno:""});
                        this.pzgl.pc=list;
                        this.myconsole().log("pc=ctjh",list);
                    });
                // let res=cs.openCall("Pzglsave","queryCb",[xmid]);
                // this.myconsole().log("Pzglsave.queryCb",res);
                // let res=cs.openCall("Pzglsave","pzgljzdy",[xmid]);
                
                // this.myconsole().log("Pzglsave.pzgljzdy");
                // this.pzgl.bgjg=res.data;
                this.loadOptions();

            },pzgljzdy(){
              
              let xmid = fus.getDetailId();

              let ceshi = {
                className: 'XmPzglWlupdateUtil',
                methodName: 'updatePzglByXmId',
                params: [
                  {
                    argType: 'java.lang.String',
                    argValue: xmid
                  }
                ],
              }

              this.getAxios(
                window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
                ceshi,
                (res) => {
                  if (res.returnInfo) {
                    this.$message.error(res.returnInfo);
                  } else {
                    console.log(res)
                  }
                })
            },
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
            loadOptions(){
                //let cs=this.csChangerFco();;
                let load=(name,header)=>{
                    let type=name+"_"+header.field;
                    let dtype={fb_name:"分包名称",fb_cgz:"采购组",fb_wlz:"物料组",fb_cbys:"成本要素",fb_slv:"税率",fb_currency:"币种"};
                    cs.executeSql
                        .cquery("dataOption",`dtype='${dtype[type]}' order by dorder`,1)
                        .then((data)=>{
                            let list=data.data;
                            this.myconsole().log("loadOptions",type,dtype[type],list);
                            if(list.length>0){
                                header.options=[];
                                for(let item of list){
                                    header.options.push({label:item.dlabel,value:item.dvalue});
                                }
                                if(type=="fb_slv"||type=="fb_currency"){
                                    this.pzgl.fb.data[header.field]=header.options[0].value;
                                    this.pzgl.fb.empty[header.field]=header.options[0].value;
                                }
                            }
                        })
                };
                let fbHeader=this.pzgl.fb.items;
                for(let items of fbHeader){
                    for(let item of items){
                        if(item.type=="select"){
                            load('fb',item);
                        }
                    }
                }
                let xmid=this.pzgl.xmid;
                let bchts=fco.open().select("ifnull(htbh,'') as htbh").from("bcht").where(`xmbh='${xmid}' and thlx in ('主合同','补充合同') and is_deleted = '0'`).list();
                let htbhs=[];
                let a="";
                htbhs.push(a);
                for(let bcht of bchts){
                    htbhs.push(bcht.htbh);
                }
                
                this.pzgl.options.htbh=htbhs;
                let options=fco.open().select("wlzms as label,name as value")
                    .from("jgscwlz").where("1=1 limit 10").list();
                this.pzgl.wl9005.headers.wlz.options=options;
                this.myconsole().log("pzglWlz",options);
            },
            isSelect(header){
                return header.type=='select';
            },
            dataShowType(header,item,type){
                if(header.field=="sfct"&&item.wlsx!='非标整机'&&item.wlsx!='分包'&&item.wlsx!='培训物料'){
                    return type=="select";
                }
                if((header.field=="htbh"||header.field=="cpx") &&item.wlsx!='非标整机'&&item.wlsx!='分包'&&item.wlsx!='培训物料'){
                    return type=="select";
                }
                /*if (header.field == "kcsx") {
                  return type == "select";
                }*/
                return type=="read";
            },
            sortPzgl(sort){
                let column=sort.column;
                this.myconsole().log("sortPzgl",column.label,column.order);
                let order=column.order;
                if(order){
                    order=order.replace("ending","")
                }
                let orders=[this.pzgl.sort.base];
                let header=this.pzgl.header;
                for(let head of header){
                    if(head.title==column.label){
                        orders.push(`${head.field} ${order}`);
                    }
                }
                if(orders.length==1){
                    orders.push("name");
                }
                this.pzgl.sort.order=orders;
                this.loadPzgl("",1);
            },
            changePc(i){
                let data=this.pzgl.data;
                let ctjh={xmccrq:"",fatjhksrq:"",ctdd:""};
                let pcs=this.pzgl.pc;
                for(let pc of pcs){
                    if(pc.value==data[i].pc){
                        ctjh=pc;
                        break;
                    }
                }
                this.myconsole().log("changeCtjh",ctjh);
                let xmccrq=ctjh.xmccrq?this.dateFormat("yyyy-MM-dd",ctjh.xmccrq):"";
                let fatjhksrq=ctjh.fatjhksrq?this.dateFormat("yyyy-MM-dd",ctjh.fatjhksrq):"";
                let ctsj=ctjh.ctsj?ctjh.ctsj:"";
                let sjsj=ctjh.sjsj?ctjh.sjsj:"";
                let plbchno=ctjh.ctpc?ctjh.plbchno:"";
                let ctpc=ctjh.ctpc?ctjh.ctpc:"";
                data[i].jhccrq=xmccrq;
                data[i].fatsj=fatjhksrq;
                data[i].ctdd=ctjh.ctdd;
                data[i].ctsj=ctsj;
                data[i].sjsj=sjsj;
                data[i].plbchno=plbchno;
                data[i].ctpc=ctpc;
                this.myconsole().log("changePc",data[i]);
                let select=this.pzgl.select;
                this.myconsole().log("changePc",i,data[i].id,select);
                let changed=select[data[i].id]||false;
                if(changed){
                    for(let item of data){
                        if(select[item.id]){
                            item.pc=data[i].pc;
                            item.jhccrq=xmccrq;
                            item.fatsj=fatjhksrq;
                            item.ctdd=ctjh.ctdd;
                            item.ctsj=ctsj;
                            item.sjsj=sjsj;
                            item.plbchno=plbchno;
                            item.ctpc=ctpc;
                            this.myconsole().log("changePc",item);
                        }
                    }
                }
            },
            selectPzgl(arr){
                this.pzgl.select={};
                for(let item of arr){
                    this.pzgl.select[item.id]=true;
                }
            },
            getQueryWlSql(gcbm,column="*",otherWhere){
                // let sql=`select ${column} from product left join wlgc on product.id = wlgc.wlmc left join pricebookitem on pricebookitem.productid = product.id `+
                //     `where ((product.is_deleted=0 and wlgc.werks='${gcbm}' and wlgc.STPRS_1!=0 and pricebookitem.listprice!=0 and (product.syxhbm is null or product.syxhbm='')) or product.gcsyfl = '1') ${otherWhere}`;

                let sql=`select ${column} from  (select p.id,p.name,pzb.jsxhyxj,p.cgzq,p.sblx,p.wgplx,p.cpdm,p.syxhbm,p.gcsyfl,pzb.jsxhbm as pzbjsxhbm,p.normt,p.groes,p.vendor   from product p left join  syxhpzbb  pzb on pzb.name = p.cpdm and pzb.is_deleted ='0'  where   p.is_deleted=0   ${otherWhere}  ) product left join wlgc on ifnull(product.pzbjsxhbm,product.cpdm)= wlgc.name and wlgc.is_deleted ='0'  left join pricebookitem on pricebookitem.productid = product.id `+
                    `where product.cpdm not like '900000000%' and `+
                    `((product.sblx ='自产品' and pricebookitem.listprice !=0 AND (product.syxhbm is null OR product.syxhbm='')  and wlgc.werks='${gcbm}') or `+
                    `(product.sblx ='外购品' and product.wgplx !='外购品' and pricebookitem.listprice !=0 AND (product.syxhbm is null OR product.syxhbm='')  and wlgc.werks='${gcbm}') or `+
                    `(product.sblx ='外购品' and product.wgplx ='外购品'  AND wlgc.STPRS_1!=0  and wlgc.werks='${gcbm}') or (product.gcsyfl = '1'  AND wlgc.STPRS_1!=0  and wlgc.werks='${gcbm}') or (product.cpdm like 'D%') )  `;

                
                let authRole=this.pzgl.userInfo.role=="2024E53657FBCAB0QRk4";//判断角色
                let gly=this.pzgl.userInfo.role=="2023DF0AF2DE06CeXcM0";//判断角色
                let ybgjy=this.pzgl.userInfo.profileId=="aaa2023CD414E7DSC6Ik";//判断角色
              if(authRole||gly||ybgjy)
              {
                  sql= `select ${column} from (select p.id,p.name,pzb.jsxhyxj,p.sblx,p.wgplx,p.cpdm,p.syxhbm,p.gcsyfl,pzb.jsxhbm as pzbjsxhbm,p.normt,p.groes,p.vendor   from product p left join  syxhpzbb  pzb on pzb.name = p.cpdm and pzb.is_deleted ='0'  where   p.is_deleted=0   and (p.cpdm != '9000000006'  or  p.id = '0092024F616BB7Fq4Zvi')  ${otherWhere}  ) product left join wlgc on ifnull(product.pzbjsxhbm,product.cpdm)= wlgc.name and wlgc.is_deleted ='0'  left join    pricebookitem on pricebookitem.productid = product.id `+
                    `where product.cpdm != '9000000005' and ((product.id = '0092024F616BB7Fq4Zvi' ) or `+
                    `(product.sblx ='自产品' and pricebookitem.listprice !=0 AND (product.syxhbm is null OR product.syxhbm='') and wlgc.werks='${gcbm}') or `+
                    `(product.sblx ='外购品' and product.wgplx !='外购品' and pricebookitem.listprice !=0 AND (product.syxhbm is null OR product.syxhbm='') and wlgc.werks='${gcbm}') or `+
                    `(product.sblx ='外购品' and product.wgplx ='外购品'  AND wlgc.STPRS_1!=0 and wlgc.werks='${gcbm}') or (product.gcsyfl = '1' AND wlgc.STPRS_1!=0 and wlgc.werks='${gcbm}')   or (product.cpdm like 'D%') )`;

              }

                return sql;
            },
            showWl(i){
                this.pzgl.current=i;
                let size=this.pzgl.wl.page.size;
                let gcbm=this.pzgl.xmxx.werks;
                let countSql=this.getQueryWlSql(gcbm,"count(*) as total","");
                cs.executeSql
                    .cqlQuery("product",countSql)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.wl.total=arr[0].total;
                    });
                let listSql=this.getQueryWlSql(gcbm,"product.*,wlgc.STPRS_1 as bzjg,product.sblx as cglx",`limit 0,${size}`);
                cs.executeSql
                    .cqlQuery("product",listSql)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.wl.data=arr;
                        this.pzgl.wl.show=true;
                    });
            },
            listProduct(current){
                current=current||1;
                let size=this.pzgl.wl.page.size;
                this.pzgl.wl.page.current=current;
                let keyword=this.pzgl.wl.keyword;
                let otherWhere="";
                if(keyword!=""){
                    otherWhere=` and (p.name like '%${keyword}%' or p.cpdm like '%${keyword}%'  or pzb.jsxhbm like '%${keyword}%' )`;
                }
                let gcbm=this.pzgl.xmxx.werks;
                let countSql=this.getQueryWlSql(gcbm,"count(*) as total",otherWhere);
                cs.executeSql
                    .cqlQuery("product",countSql)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.wl.total=arr[0].total;
                    });
                let listSql=this.getQueryWlSql(gcbm,"product.*,wlgc.STPRS_1 as bzjg,product.sblx as cglx",`${otherWhere} limit ${(current-1)*size},${size}`);
                cs.executeSql
                    .cqlQuery("product",listSql)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.wl.data=arr;
                    });
            },
            listProductInCpdm(){
                let size=this.pzgl.wl.page.size;
                let current=1;
                this.pzgl.wl.page.current=current;
                let keyword=this.pzgl.wl.keyword;
                let otherWhere=` and cpdm in ('${keyword.split(",").join("','")}')`;
                let gcbm=this.pzgl.xmxx.werks;
                let countSql=this.getQueryWlSql(gcbm,"count(*) as total",otherWhere);
                cs.executeSql
                    .cqlQuery("product",countSql)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.wl.total=arr[0].total;
                    });
                let listSql=this.getQueryWlSql(gcbm,"product.*,wlgc.STPRS_1 as bzjg,product.sblx as cglx",`${otherWhere} limit ${(current-1)*size},${size}`);
                cs.executeSql
                    .cqlQuery("product",listSql)
                    .then((data)=>{
                        let arr=data.data;
                        this.pzgl.wl.data=arr;
                    });
            },
            productSizeChange(size){
                this.pzgl.wl.page.size=size;
                this.listProduct(1);
            },
            listpzglSizeChange(size){
                this.pzgl.page.size=size;
                this.loadPzgl("",1);
            },
            listpzglCurrentChange(current){
                
                this.loadPzgl("",current);
                
            },
            searchWl(){
                this.listProduct(1);
            },
            selectWl(arr){
                this.myconsole().log(arr);
                this.pzgl.wl.select=arr;
            },
            addPzgl(){
                let userId=this.pzgl.userId;
                let xmid=this.pzgl.xmid;
                let arr=this.pzgl.wl.select;
                let total=this.pzgl.data.length;
                let n=total+1;
                let header=this.pzgl.header;
                let current=this.pzgl.current;
                let w2p=this.pzgl.wl.wl2pzgl;
                for(let item of arr){
                    if(current<total){
                        for(let w in w2p){
                            let p=w2p[w];
                            this.pzgl.data[current][p.pzgl]=item[w]||p.defVal;
                        }
                        if(item.cpdm=="9000000006"){
                            this.pzgl.data[current].bgsl=1;
                        }
                        current++;
                    }else{
                        let obj={type:"empty",xmxx:xmid,ownerid:userId,createbyid:userId,lastmodifybyid:userId};
                        for(let head of header){
                            obj[head.field]=null;
                        }
                        obj.order=n;
                        obj.name=item.name;
                        obj.wlbh=item.cpdm;
                        for(let f in item){
                            obj[f]=item[f];
                        }
                        obj.id="newWl"+n;
                        for(let w in w2p){
                            let p=w2p[w];
                            obj[p.pzgl]=item[w]||p.defVal;
                        }
                        if(item.cpdm=="9000000006"){
                            obj.bgsl=1;
                        }
                        this.pzgl.data.push(obj);
                        n++;
                    }
                }
                this.cancelSelectWl();
            },
            showRemove(item){
                return item.type=='empty'||item.id.indexOf("split")>-1;
            },
            removePzgl(i){
                let data=this.pzgl.data;
                let pzgl=this.pzgl.data[i];
                if(pzgl.id.indexOf("split")>-1){
                    for(let item of data){
                        if(item.id==pzgl.pid){
                            item.sl+=pzgl.sl*1;
                            break;
                        }
                    }
                }
                this.pzgl.data.splice(i,1);
            },
            addPzgl1(){
                this.pzgl.wl.show=false;
                let i=this.pzgl.wl.radio;
                let item=this.pzgl.wl.data[i];
                let pzgl=this.pzgl.data[this.pzgl.current];
                pzgl.name=item.name;
                pzgl.wlbh=item.wlbm;
                pzgl.sl=item.sl;
                this.pzgl.wl.radio=-1;
            },
            addEmpty(){
                let n=this.pzgl.data.length+1;
                let userId=this.pzgl.userId;
                let xmid=this.pzgl.xmid;

                let xmxxdqlcb = this.pzgl.xmxx.dqlcb;
                
                if(xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }


                let empty={
                    type:"empty",
                    order:n,
                    id:"new"+n,
                    ProductId:null,
                    kcqk:null,
                    name:null,
                    wlbh:null,
                    dw:null,
                    sl:null,
                    bghsl:null,
                    htbh:null,
                    sjbm:null,
                    cpx:null,
                    wlxqrq:null,
                    jhccrq:null,
                    xmccrq:null,
                    ownerid:userId,
                    createbyid:userId,
                    lastmodifybyid:userId,
                    xmxx:xmid,
                    sfct:"成套",
                    pc:"暂不采购",
                };
                this.pzgl.data.push(empty);
            },
            querySearch(q,c){
                this.myconsole().log("query",q)
                let otherWhere="";
                if(q){
                    otherWhere+=` and (p.name like '%${q}%' or p.cpdm like '%${q}%' or p.normt like '%${q}%' or pzb.jsxhbm like '%${q}%') `;
                }
                let gcbm=this.pzgl.xmxx.werks;
                let sql=this.getQueryWlSql(gcbm,"product.*,wlgc.STPRS_1 as bzjg,product.sblx as cglx",otherWhere+" limit 20");
                cs.executeSql
                    .cqlQuery("product",sql)
                    .then((a)=>{
                        let arr=a.data;
                        for(let obj of arr){
                            obj.value=obj.name;
                        }
                        c(arr);
                    });
            },
            handleSelect(item,i){
                let w2p=this.pzgl.wl.wl2pzgl;
                for(let w in w2p){
                    let p=w2p[w];
                    this.pzgl.data[i][p.pzgl]=item[w]||p.defVal;
                }
                if(item.cpdm=="9000000006"){
                    this.pzgl.data[i].bgsl=1;
                }
                this.myconsole().log("select a product",item,this.pzgl.data[i]);
            },
            copyObject(src,option){
                /*
                src源对象。
                option:{fields:["name@xm"],filters:["id"]}：
                fields是要复制的属性名，不加@生成的对象与源对象属性名一致，加@后面跟新属性名；
                filters要过滤的属性。
                */
                option=option||{fields:null,filters:null};
                let fields=option.fields;
                let obj={};
                let need={};
                let n=0;
                if(fields){
                    for(let f of fields){
                        need[f]=true;
                        n++;
                    }
                }
                if(n==0){
                    for(let f in src){
                        need[f]=true;
                    }
                }
                let filters=option.filters;
                let filter={};
                if(filters){
                    for(let f of filters){
                        filter[f]=true;
                    }
                }
                for(let f in need){
                    let farr=f.split("@");
                    if(farr.length==1){
                        farr[1]=farr[0];
                    }
                    if(src[farr[0]]!=undefined){
                        if(filter[farr[0]]){
                            continue;
                        }
                        obj[farr[1]]=src[farr[0]];
                    }
                }
                return obj;
            },
            doSave(){
                //fco.beginTest();
                this.isButtonDisabled = true;
                let userId=this.pzgl.userId;
                let xmid=this.pzgl.xmid;
                let data=this.pzgl.data;
                let updates=[];
                let inserts=[];
                let htarr=[];
                let isSp=typeof(arguments[0])=="function";
                let orderNo=0;

                let xmxxactivity = this.pzgl.xmxx.activity;
                if(xmxxactivity ==undefined || xmxxactivity==null || xmxxactivity==''){
                    this.warnMsg("请于SAP项目信息同步后再维护批次,项目启动后30分钟同步完成。");
                    this.isButtonDisabled = false;
                    return false;
                }

                for(let item of data){
                    orderNo++;
                    item.lastmodifybyid=userId;
                    item.createbyid=userId;
                    item.xmxx=xmid;
                    let fbname = item.name||"未命名分包";
                    if(!item.htbh&&item.wlsx !="非标整机" &&item.wlsx !="分包" &&item.wlsx !="培训物料" && fbname.indexOf("关联交易") < 0){
                        this.warnMsg(`第${orderNo}行：请选择合同编号`);
                        this.isButtonDisabled = false;
                        return false;
                    }
                    if(item.wlsx!="非标整机" &&item.wlsx !="分包" &&item.wlsx !="培训物料" && fbname.indexOf("关联交易") < 0){
                        if(!item.cpx){
                            this.warnMsg(`第${orderNo}行：请选择产品线`);
                            this.isButtonDisabled = false;
                            return false;
                        }
                    }

                    if((item.gcwlbm=="" || item.gcwlbm ==undefined) && item.wlsx =="项目物料"  && item.pc !="暂不采购"   && item.pc != undefined   && item.pc !=""  && item.wlbh != '9000000005'  && item.wlbh != '9000000006'  ){
                            this.warnMsg(`第${orderNo}行：物料未扩充工厂，不允许维护批次`);
                            this.isButtonDisabled = false;
                            return false;

                    }

                    let isNew=item.id.indexOf("new")>-1;
                    let isSplit=item.id.indexOf("split")>-1;
                    if(isNew||isSplit){
                        if(isNew){
                            if( item.bghsl==0 || item.bghsl==null || item.bghsl=='' || item.bghsl==null ){
                                this.warnMsg(`第${orderNo}行：新增数据变更后数量不能等于0！`);
                                this.isButtonDisabled = false;
                                return false;
                            }
                        }
                        if(isSplit){
                            if(item.sl<=0){
                                this.warnMsg(`第${orderNo}行：拆分数量不能小于等于0！`)
                                this.isButtonDisabled = false;
                                return false;
                            }
                        }
                        let obj=this.copyObject(item,{filters:['id']});
                        obj.rsnum="";
                        obj.rspos="";
                        obj.RSNUM="";
                        obj.RSPOS="";
                        if(obj.name){
                            
                            obj.wlsx=obj.wlsx||"项目物料";
                            inserts.push(obj);
                        }else{
                            this.warnMsg(`第${orderNo}行：请检查增加行是否选择物料！`);
                            return ;
                        }
                    }else{
                        let changFields=this.dataIsChange(item);
                        if(item.spzt!="审批中"){
                            changFields.push("bgsl");
                        }
                        let obj=this.copyObject(item,{fields:['id','lastmodifybyid','bcbgwlbs',...changFields]});
                        obj={...item};
                        let isSplit=item.sl!=item.oldsl;
                        let rsnumxx=item.rsnum;
                        if((rsnumxx != undefined && rsnumxx!= '' && rsnumxx!= null )  && item.oldpc != '' && item.oldpc != null && item.oldpc != undefined && item.oldpc != '暂不采购' && (item.pc =='' || item.pc == null ||  item.pc == undefined ||  item.pc == '暂不采购') )
                        {
                            this.isButtonDisabled = false;
                            this.warnMsg(`第${orderNo}行：已采购物料，不允许修改为暂不采购，请走变更取消采购！`);
                            return false;

                        }

                        if(isSplit){
                            obj.sl=item.sl;
                            
                            
                            let pcxx=item.sl!=item.pc;
                            if((rsnumxx != undefined && rsnumxx!= '' && rsnumxx!= null ) && (pcxx == null || pcxx ==undefined || pcxx == '') )
                            {
                                this.isButtonDisabled = false;
                                this.warnMsg(`第${orderNo}行：请先维护拆分物料批次！`);
                                return false;
                            }
                            
                        }
                        this.myconsole().log("update.pzgl",obj);
                        if((obj.bgsl||obj.pc||isSplit) && obj.wlzt != '已发货' && obj.spzt != '审批中'){
                            if(isSp&&obj.bgsl&&obj.bgsl!=0){
                                obj.spzt="审批中";
                            }
                            obj.orderNo=orderNo;
                            this.myconsole().log("doSave.changFields",changFields,orderNo);
                            if(changFields.length>0|| (isSp&&obj.bgsl&&obj.spzt=="审批中")){
                                //this.toggleSelect(item);
                                updates.push(obj);
                                this.myconsole().log("updates2",updates[updates.length-1]);
                            }
                        }

                    }

                }
                for(let u of updates){
                    for(let f in u){
                        if(u[f]==null){
                            delete u[f];
                        }
                    }
                }
                this.myconsole().log("updates",updates);
                this.myconsole().log("inserts",inserts);
                //过滤修改数据
                //console.log("updates",updates);
                updates = updates.filter(u => {
                  return u.sl!=u.oldsl|| u.bgsl != u.oldbgsl ||
                        u.pc != u.oldpc || u.spzt =='审批中' || u.wlzcb != u.oldwlzcb  || u.htbh != u.oldhtbh || u.cpx != u.oldcpx || u.sfct != u.oldsfct
              });
              htarr=updates;
               console.log("updates",updates);
               console.log("inserts",inserts);
              //合并修改数据
               for(let item of inserts)
               {
                  htarr.push(item);
               }
               console.log("htarr",htarr);
                let that=this;
                let saveData=()=>{
                        let callback=()=>{
                            this.myconsole().log("loadPzgl回调：",this.pzgl.data);
                        };
                        if(isSp){

							const paramdata = JSON.stringify(htarr);
                                  var ppssp = {};
                                  ppssp.className = 'PzglsaveNew';
                                  ppssp.methodName = 'Savepzgl';
                                
                                  let updateUid= 'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
                                  ppssp.params = [
                                    {
                                      argType: "java.lang.String",
                                      argValue: paramdata
                                    }, 
                                    {
                                      argType: "java.lang.String",
                                      argValue: updateUid
                                    },
                                    {
                                      argType: "java.lang.String",
                                      argValue: xmid
                                    }
                                  ];
  
                                  let axios = this.resetAxios();
                                    axios
                                      .postLight(this.propObj.axiosAddres, ppssp)
                                      .then((res) => {
                                        console.log(res);
                                        console.log(res.data.Success);
                                        if (res.data.Success) {
                                            this.$message({
                                            type: "success",
                                            message: res.data.msg,
                                            onClose: () => {
                                                if(res.data.msg.indexOf("往SAP推送数据失败")>-1)
                                            {
                                                window.$CCDK.CCMessage.showMessage(res.data.msg,"error");
                                                window.alert(res.data.msg);
                                                return;

                                            }
                                            }
                                          });

                                            

                                        } else {
                                            console.log("保存失败");
                                        }
                                      })
                                      .catch((err) => {
                                        console.error(err);
                                        this.$message.error(err);
                            });
                            callback=arguments[0];
                        }else{
                            
                            const paramdata = JSON.stringify(htarr);
                                  var ppsBc = {};
                                  ppsBc.className = 'PzglsaveNew';
                                  ppsBc.methodName = 'Savepzgl';
                                
                                  let updateUid= 'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
                                  ppsBc.params = [
                                    {
                                      argType: "java.lang.String",
                                      argValue: paramdata
                                    }, 
                                    {
                                      argType: "java.lang.String",
                                      argValue: updateUid
                                    },
                                    {
                                      argType: "java.lang.String",
                                      argValue: xmid
                                    }
                                  ];
                                    
                                  let axios = this.resetAxios();
                                    axios
                                      .postLight(this.propObj.axiosAddres, ppsBc)
                                      .then((res) => {
                                        console.log(res);
                                        console.log(res.data.Success);
                                        if (res.data.Success) {
                                            this.$message({
                                            type: "success",
                                            message: res.data.msg,
                                            onClose: () => {
                                            if(res.data.msg.indexOf("往SAP推送数据失败")>-1)
                                            {
                                                window.$CCDK.CCMessage.showMessage(res.data.msg,"error");
                                                window.alert(res.data.msg);

                                            }
                                            }
                                    });
                        this.loadPzgl(callback,1);
                    }else {
                        // that.$message.error("配管理数据保存失败！"+msg);
                        console.log("保存失败");
                    }
                    })
                                      .catch((err) => {
                                        console.error(err);
                                        this.$message.error(err);
                                      });                        
                               }
                        that.loadPzgl(callback,1);
                    this.pzgl.btnLoading=false;
                };
                this.pzgl.btnLoading=true;
                saveData();
                fco.open().log().save();
            },
            toggleSelect(row){
                this.$refs.pzglTable.toggleRowSelection(row);
            },
            doSubmit(){
                let data=this.pzgl.data;
                let orderNo=0;
                
                let xmxxdqlcb = this.pzgl.xmxx.dqlcb;
                
                if(xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }


                for(let item of data){
                    orderNo++;
                    if(item.id.indexOf("new")>-1&&!item.bgsl){
                        this.warnMsg(`第${orderNo}行：新增数据变更数量不能为空或0`)
                        return false;
                    }

                   
                    if(item.id.indexOf("split")>-1){
                        this.warnMsg(`第${orderNo}行：有物料拆分数量请先保存后，再提交！`)
                        return false;
                    }

                    let wlfhsl = item.fhsl||0;
                    let wlsl = item.sl;
                    let wlenmng = item.enmng||0;
                    let wlbghsl = item.bghsl;
                    let wlwlzt = item.wlzt||"未发货";
                    
                    if(wlsl>0 && wlwlzt != '已发货')
                    {
                        if(wlenmng>0)
                        {   
                            if(wlbghsl < wlenmng)
                            {
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+orderNo+"行，变更后数量不允许小于提货数量");
                                this.$message({
                                    message: "第"+orderNo+"行，变更后数量不允许小于提货数量",
                                    type: 'warning',
                                    offset: 50
                                });

                                return ;

                            }else if(wlbghsl < wlfhsl){
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+orderNo+"行，变更后数量不允许小于申请发货数量，变更先修改发运计划。");
                                this.$message({
                                    message: "第"+orderNo+"行，变更后数量不允许小于申请发货数量，变更先修改发运计划。",
                                    type: 'warning',
                                    offset: 50
                                });
                                return ;

                            }

                        }else{
                            if(wlbghsl < wlfhsl)
                            {
                                this.isButtonDisabled = false;
                                this.warnMsg("第"+orderNo+"行，变更后数量不允许小于申请发货数量，变更先修改发运计划。");
                                this.$message({
                                    message: "第"+orderNo+"行，变更后数量不允许小于申请发货数量，变更先修改发运计划。",
                                    type: 'warning',
                                    offset: 50
                                });
                                return ;
                            }
                        }

                    }
                    


                }

                
                
                this.pzgl.bgcx.data.fj="";
                this.pzgl.bgcx.data.fqsj=this.dateFormat("yyyy-MM-dd HH:mm:ss",new Date());
                this.pzgl.sp.show=true;
            },
            doApproval(){
                //本次变更物料标识，非常重要，决定着新增变更物料能否保存
                let bcbgwlbs=this.pzgl.userId+(new Date()).getTime();
                this.pzgl.sp.approved=true;
                this.myconsole().log("doApproval.bcbgwlbs",bcbgwlbs);
                let noHasBgwl=()=>{
                    let notFound=true;
                    let items=this.pzgl.data;
                    let logs=[];
                    for(let item of items){
                        if(item.spzt&&item.spzt=="审批中"){
                            continue;
                        }
                        let slbg=item.bgsl&&item.bgsl!=""&&item.bgsl!=0;
                        let isFb=item.wlsx=="分包"&&slbg;
                        if(slbg||isFb){
                            item.bcbgwlbs=bcbgwlbs;
                            notFound=false;
                            logs.push(item.bcbgwlbs);
                        }
                    }
                    this.myconsole().log("noHasBgwl",notFound,logs.join());
                    return notFound;
                };
                let getBgwl=(bgcx)=>{
                    let arr=[];
                    let items=this.pzgl.data;
                    let log=[];
                    for(let item of items){
                        if(item.bcbgwlbs){
                            log.push(item.bcbgwlbs+"=="+bcbgwlbs);
                        }
                    }
                    this.myconsole().log("getBgwl.items",log.join());
                    for(let item of items){
                        let slbg=item.bgsl&&item.bgsl!=""&&item.bgsl!=0;
                    	let isFb=item.wlsx=="分包"&&slbg;
                        if((slbg||isFb) && item.spzt&&item.spzt !="审批中"){
                            let xmwl=this.copyObject(item,{fields:["wlbh@wlbm","sl","bgsl","bghsl","xmxx","dw","wlsx",
                                    "fbjg","fbsm","cgz@cgzz","zxsj","cbys","wlz","slv"]});
                            xmwl.sfbg="是";
                            xmwl.bghsl=xmwl.sl*1+xmwl.bgsl*1;
                            let bgwl={bgcx,wlpz:item.id,pzgl:item.id,...this.pzgl.ccObject,...xmwl,CCObjectAPI:"xmwl"};
                            arr.push(bgwl);
                        }
                    }
                    this.pzgl.bgwl=arr;
                    this.myconsole().log("getBgwl.bgwls",arr);
                };

                let save=()=>{
                    let open=fco.open();
                    //插入变更查询表数据
                    this.pzgl.bgcx.data.CCObjectAPI="bgcx";
                    open.insert("bgcx").value(this.pzgl.bgcx.data).execute();
                    this.myconsole().log("insert bgcx",this.pzgl.bgcx.data);
                    //插入变更物料记录
                    getBgwl(this.pzgl.bgcx.data.id)
                    let bgwls=this.pzgl.bgwl;
                    open.insert("xmwl").values(bgwls).execute();
                    this.myconsole().log("insert xmwl ",bgwls);
                    // let flag=open.approval().recordId(this.pzgl.bgcx.data.id).fprId(this.pzgl.userId).submit();
                  let flag=fco.callJava().class("bgcxUtil").method("submitBeforeMethod").params().string(this.pzgl.bgcx.data.id).send();
                  if(flag){
                        this.successMsg("已提交审批！");
                        // fus.refreshList();
                        this.pzgl.sp.show=false;
                        this.pzgl.sp.approved=false;
                    }else{
                        let err=msg=>{
                            this.errorMsg("提交审批失败："+msg);
                        };
                        this.pzgl.sp.approved=false;
                        fco.msg(err);
                    }
                    // this.pzgl.sp.approved=false;
                    this.pzgl.btnLoading=false;
                    fco.open().log().save();
                };
                this.myconsole().log("doApproval.save.bgcx",this.pzgl.bgcx.data);
                let xmxx=this.pzgl.xmxx;
                if(!xmxx.xmjlfyshr){
                    this.warnMsg("请配置项目“一级费用审核人”！");
                    // this.pzgl.sp.approved=false;
                    return false;
                }
                let data=this.pzgl.data;
                let r=1;
                for(let item of data){
                    if(item.bghsl==0&&item.id.indexOf("new")>-1){
                        this.warnMsg(`第${r++}行：新增数据变更后数量不能小于等于0！`)
                        this.pzgl.sp.approved=false;
                        return false;
                    }
                }
                if(noHasBgwl()){
                    this.warnMsg("没有需要审批的物料！");
                    this.pzgl.sp.approved=false;
                    return false;
                }
                // let required={fj:"请选择附件！",bgyy:"请选择变更原因！"};
                let required={bgyy:"请选择变更原因选项！",bgyysm:"请输入变更原因说明"};
                for(let f in required){
                    let value=this.pzgl.bgcx.data[f];
                    if(value==""){
                        this.warnMsg(required[f]);
                        this.pzgl.sp.approved=false;
                        return false;
                    }
                }
                this.pzgl.btnLoading=true;
                //fco.beginTest();
                this.doSave(save);
            },
            approvalFinished(){
            },
            showBgcxBtn(item){
                if(item.wlsx=="分包"||item.wlsx=='非标整机'){
                    return false;
                }
                if(item.id.indexOf("split")>-1){
                    return false;
                }
                let htsl=item.hetsl||0;
                let sl=item.sl||0;
                if(htsl!=sl){
                    return true;
                }
                return false;
            },
            setFileInfo(file){
                this.pzgl.file.params.fileName=file.name;
                try {
                    let token = window.$CCDK.CCToken.getToken();
                    this.pzgl.file.headers.Accesstoken = token;
                } catch (e) {
                    typeof(e);
                    let openParam=cs.getOpenParams();
                    this.pzgl.file.headers.Accesstoken = openParam.token;
                }
            },
            spSetFiles(list){
                let ids=[];
                let files=[];
                for(let item of list){
                    let data=item.response.data;
                    ids.push(data.fileid);
                    files.push({filename:data.name+"."+data.type});
                }
                this.pzgl.bgcx.data.fj=ids.join();
                this.pzgl.bgcx.data.fjList=files;
                this.myconsole().log("spSetFiles",this.pzgl.bgcx.data);
            },
            spUploadSuccess(resp,file,list){
                this.myconsole().log("spUploadSuccess",file,list);
                this.spSetFiles(list);
            },
            spRmoveFile(file,list){
                this.myconsole().log("spRomoveFile",file,list);
                this.spSetFiles(list);
            },
            fbUploadSuccess(resp){
                this.myconsole().log("fbUploadSuccess",resp);
                let fbsm=this.pzgl.fb.data.fbsm;
                if(fbsm==undefined){
                    this.pzgl.fb.data.fbsm="";
                    fbsm="";
                }
                if(fbsm!=""){
                    fbsm+=",";
                }
                this.pzgl.fb.data.fbsm=fbsm+resp.data.fileid;
                let list=this.pzgl.fb.data.fbsmList;
                if(list==undefined){
                    this.pzgl.fb.data.fbsmList=[];
                }
                this.pzgl.fb.data.fbsmList.push({filename:resp.data.name+"."+resp.data.type});
            },
            fbRemoveFile(file){
                let id=file.response.data.fileid;
                let filesId=this.pzgl.fb.data.fbsm.split(",");
                let filesName=this.pzgl.fb.data.fbsmList;
                let i=filesId.indexOf(id);
                filesId.splice(i,1);
                filesName.splice(i,1);
                this.pzgl.fb.data.fbsm=filesId.join(",");
                this.pzgl.fb.data.fbsmList=filesName;
            },
            getUploadAction(){
                let action="https://ap1.apis.cloudcc.cn/api/file/upload";
                try{
                    action=window.$CCDK.CCConfig.getSvc()['ccex-apitsf']+"/api/file/upload";
                }catch (e) {
                    this.myconsole().log(e);
                    let openParam=cs.getOpenParams();
                    action=openParam.openurl+"/api/file/upload";
                }
                this.pzgl.file.action=action;
                this.myconsole().log("getUploadAction",action);
            },
            queryXmwl(item){
                let params="";
                let path="";
                if(location.hostname=="localhost"){
                    params+="?"
                }else{
                    path="/#/injectionComponent?page=bgcxwl&button=Home&";
                }
                params+=`bgcxwl=1&xmxx=${item.xmxx}&wlbm=${item.wlbh}`;
                top.open(location.origin+path+params,"_blank")
            },
            addFb(){
                let ymxzbs = this.pzgl.xmxx.ymxzbs;
                let xmxxdqlcb = this.pzgl.xmxx.dqlcb;
                if(ymxzbs=='试点项目')
                {
                    this.warnMsg("试点项目先通过SAP变更增加分包！");
                    return;
                }
                if(xmxxdqlcb=='系统投运' || xmxxdqlcb=='最终验收' || xmxxdqlcb=='项目关闭' || xmxxdqlcb=='质保完成')
                {
                    this.warnMsg("项目投运翻牌后不允许发生成本！");
                    return;
                }

                this.pzgl.fb.title="新增分包";
                this.pzgl.fb.show=true;
                this.pzgl.fb.data={...this.pzgl.fb.empty};
                let lshlb = fco
        .callJava()
        .class("GcJkdy")
        .method("querylcxx")
        .params()
        .string("")
        .string("getStatus")
        .string(this.pzgl.xmid)
        .send();
      console.log(this.pzgl.fb.items);
      this.pzgl.fb.items[1][3].options = lshlb.data.data;
            },
            hideFbDialog(){
                this.pzgl.fb.data={...this.pzgl.fb.empty};
                this.pzgl.fb.show=false;
                this.loadPzgl("",1);
                this.myconsole().log("hideFbDialog",this.$refs.fbupload);
                try {
                    this.$refs.fbupload.clearFiles();
                } catch (e) {
                    console.error(e);
                }
            },
            fbmc2fblx(){
                let fb=this.pzgl.fb.data;
                let xmfbf={
                    "安装费分包":"项目分包费",
                    "组态调试分包":"项目分包费",
                    "维修分包（不涉及物料更换）":"项目分包费",
                    "设计服务分包":"项目分包费",
                    "其它：项目分包费":"项目分包费",
                };
                if(xmfbf[fb.name]){
                    fb.wlz="项目分包费";
                }else{
                    fb.wlz="项目分包料";
                }
            },
            doFb(){
                let userId=this.pzgl.userId;
                let fb=this.pzgl.fb.data;
                let items=this.pzgl.fb.items;
                for(let arr of items){
                    for(let item of arr){
                        if(item.required){
                            if((fb[item.field]==""|| fb[item.field]==null) && item.label.indexOf("分包说明（附件）") < 0 && item.label.indexOf("流水号") < 0){
                                this.warnMsg(item.label+"为必填项！");
                                return false;
                            }
                            
                            if(fb.sfljcg=="是" && fb.name!="服务分包-（灵活用工分包）" && (fb.lshs==""|| fb.lshs==null) && item.label.indexOf("流水号") > -1){
                                this.warnMsg("是否立即采购为是时："+item.label+"为必填项！");
                                return false;
                            }

                            if(fb.sfljcg=="是" && fb.name!="服务分包-（灵活用工分包）" && item.label.indexOf("流水号") > -1){
                                let fblshs = fb.lshs;
                                if(fblshs.indexOf("-")>-1){
                                    let fbwb = fblshs.substring(fblshs.indexOf("-")+1);
                                    if(fbwb == "安装施工分包" ||fbwb == "安装材料分包" ||fbwb == "电气盘柜分包" ||fbwb == "视频显示分包" ||fbwb == "操作台分包"){
                                        if(fb.name!=fbwb){
                                            this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                            return false;
                                        }
                                    }
                                    if(fbwb.indexOf("特殊仪表分包--") >-1 && fb.name !="特殊仪表分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("维修分包--") >-1 && fb.name !="维修分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("服务分包--") >-1 && fb.name !="服务分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("工程设计分包--") >-1 && fb.name !="工程设计分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("专用设备分包--") >-1 && fb.name !="专用设备分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("应用软件分包--") >-1 && fb.name !="应用软件分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("各类控制系统分包--") >-1 && fb.name !="各类控制系统分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    if(fbwb.indexOf("其他分包--") >-1 && fb.name !="其他分包" ){
                                        this.warnMsg("LTC下发分包类型，须与OA分包下发流程分包类型一致；OA分包名称： " + fbwb + "！");
                                        return false;
                                    }
                                    
                                }

                            }

                            if( fb.name!="服务分包-（灵活用工分包）" && (fb.lshs != "" && fb.lshs != null && fb.lshs != undefined ) && item.label.indexOf("流水号") > -1){
                                let checklshs = fb.lshs;
                                if(checklshs.indexOf("-")>-1 && (fb.oldlsh ==null || fb.oldlsh =="" || fb.oldlsh ==undefined) ){
                                    let oafbname = checklshs.substring(checklshs.indexOf("-")+1);
                                    console.log(oafbname);
                                    // return false;
                                }else{
                                    console.log("之前已经保存过了");
                                }
                                
                                
                            }

                        }
                        
                    }
                }

                for(let arr of items){
                    for(let item of arr){
                        if(item.required){
                            if((fb[item.field]==""|| fb[item.field]==null) && item.label.indexOf("分包说明（附件）") < 0 && item.label.indexOf("流水号") < 0){
                                this.warnMsg(item.label+"为必填项！");
                                return false;
                            }
                            
                            if(fb.sfljcg=="是" && fb.name!="服务分包-（灵活用工分包）" && (fb.lshs==""|| fb.lshs==null) && item.label.indexOf("流水号") > -1){
                                this.warnMsg("是否立即采购为是时："+item.label+"为必填项！");
                                return false;
                            }
                        }
                        
                    }
                }

                fb.xmxx=this.pzgl.xmid;
                fb.lastmodifybyid=userId;
                fb.wlsx="分包";
                fb.CCObjectAPI="pzgl";
                if(fb.id){
                    let fbdata={};
                    for(let f in fb){
                        if(fb[f]!=null){
                            fbdata[f]=fb[f];
                        }
                    }
                    //修改
                    let flag=fco.open().update("pzgl").set().one(fbdata).execute();
                    if(flag){
                        this.successMsg("分包修改成功！");
                        this.hideFbDialog();
                    }else{
                        this.$message.error("分包修改失败："+fco.message);
                    }
                }else{
                    fb.ownerid=userId;
                    fb.createbyid=userId;
                    let flag=fco.open().insert("pzgl").value(fb).execute();
                    if(flag){
                        this.successMsg("分包添加成功！");
                        this.hideFbDialog();
                    }else{
                        this.$message.error("分包添加失败！");
                    }
                }

            },
            mergeFb(item){
                let column=item.column;
                let row=item.row;
                if(row.wlsx=="分包"&&column.label=="变更查询"){
                    let headers=this.pzgl.header;
                    let i=0;
                    for(let header of headers){
                        if(i!=0){
                            i++;
                        }
                        if(column.label==header.title){
                            i=1;
                        }
                    }
                    return {rowspan:1,colspan:i-4};
                }
                return {rowspan:1,colspan:1};
            },
            fbFormat(row){
                let href="";
                if(row.fbsm){
                    href=cs.getDownloadUrl(row.fbsm);
                }
                let a=function(val,def="无"){
                    if(val){
                        return val;
                    }
                    return def;
                }
                let dateFormat=(val)=>{
                    if(val){
                       return this.dateFormat("yyyy-MM-dd",val);
                    }
                    return "无";
                };
                let fbxx=`<b>分包价格（不含税）：</b>${a(row.fbjg,0)*1}元，<b>税率：</b>${a(row.slv)}，
                <b>分包合同编号：</b>${a(row.fbhtbh)}，<b>采购申请号：</b>${a(row.BANFN)}，<b>采购订单号：</b>${a(row.cgddh)}，<b>开始执行时间：</b>${dateFormat(row.zxsj)}，
                <b>入库比例：</b>${a(row.rksl,0)*100}%，
                <b>分包说明（附件）：</b>`;
                
                if(href){
                    for(let fbsmobj of row.fbsmList){
                        fbxx+=`<a style="color:#409eff;" title="点击下载" href="${cs.getDownloadUrl(fbsmobj.fileid)}">${fbsmobj.filename}</a>`;
                    }

                    // fbxx+=`<a style="color:#409eff;" title="点击下载" href="${href}">${row.fbsmList[0].filename}</a>`;
                }else{
                    fbxx+='无';
                }
                return fbxx;
            },
            fileDownload(item,field){
                cs.downloadFile(item[field]);
            },
            fbEditable(header,item){
                let fbname=item.name||"";
                return item.wlsx=='分包'&&header.field=="name"&&!fbname.startsWith("关联交易") && this.pzgl.isXmjl && item.kzear != 'X'  ; //&& this.pzgl.xmxx.ymxzbs =="自动生成"
            },
            editFb(item){
                this.pzgl.fb.title="修改分包";
                this.pzgl.fb.show=true;
                this.pzgl.fb.data={...item};
                let bjlsh = this.pzgl.fb.data.lshs;
      console.log(bjlsh);
    //   if (bjlsh !== "" && bjlsh !== null && bjlsh !== undefined) {
    //     console.log("不为空");
    //   } else {
        let lshlb = fco
          .callJava()
          .class("GcJkdy")
          .method("querylcxx")
          .params()
          .string("")
          .string("getStatus")
          .string(this.pzgl.xmid)
          .send();
        console.log(this.pzgl.fb.items);
        this.pzgl.fb.items[1][3].options = lshlb.data.data;
    //   }
                let fileList=[];
                let fbsmList=item.fbsmList;
                if(fbsmList){
                    for(let fbsm of fbsmList){
                        fileList.push({name:fbsm.filename});
                    }
                    this.pzgl.fb.fileList=fileList;
                }
            },
fbNoSelect(value, field) {
  // 根据条件判断是否需要禁用下拉框
  let sfgllsh=this.pzgl.fb.data.sfgllsh;console.log(sfgllsh);

  if ( (field === 'lshs'|| field === 'sfljcg'|| field === 'fbjg')  &&(this.pzgl.fb.data.BANFN!== ""&&this.pzgl.fb.data.BANFN!== null &&this.pzgl.fb.data.BANFN!== undefined)  ) {
    if(field === 'lshs' && (this.pzgl.fb.data.lshs== "" || this.pzgl.fb.data.lshs == null || this.pzgl.fb.data.lshs == undefined)  ){
            return false; // 禁用下拉框
    }
    return false; // 禁用下拉框
  } else {
    return false; // 不禁用下拉框
  }
},
isCreatedAfter(dateString) {
    // 将 createda 和传入的日期字符串转换为 Date 对象
    console.log(dateString+'日期');
    const createdDate = new Date(this.createda);
    const comparisonDate = new Date(dateString);
    
    // 返回比较结果
    return createdDate > comparisonDate;
  },
            deletable(header,item){
                let sl=item.sl||0;
                let spzt=item.spzt||'未审批';
                let hetsl=item.hetsl||'0';
                let rsnum=item.rsnum||"";
                this.myconsole().log("deletable",sl<=0,spzt=='未审批',header.field=="name",item.wlsx=='分包');
                return (((sl<=0&&spzt=='未审批')&&header.field=="name"&&item.wlsx=='分包')||((sl==0&&hetsl==0)&&header.field=="name"&&item.wlsx!='分包')) && rsnum=="";
            },
            delOnePzgl(item){
                fco.beginTest();
                //let flag=fco.open().update("pzgl").set().one({id:item.id,is_deleted:1}).execute();
                let flag=fco.open().executeSql(`update pzgl set is_deleted=1 where id='${item.id}'`);
                if(flag){
                    this.successMsg("删除成功！");
                    this.loadPzgl(()=>{},1);
                }else{
                    this.successMsg("删除失败！");
                }
                fco.endTest();
            },
            // is9005(header,item){
            //     // return item.wlbh=='9000000005'&&header.field=="name"&&this.pzgl.isXmjl;
            //     // return item.wlbh=='9000000005'&&header.field=="name"&&this.pzgl.isXmjl && item.xmxx='';

            //     return false;
            // },
            edit9005(item){
                this.pzgl.wl9005.show=true;
                let fields=this.pzgl.wl9005.orders;
                for(let field of fields){
                    this.pzgl.wl9005.data[field]=item[field];
                }
                this.pzgl.wl9005.data.id=item.id;
            },
            save9005(){
                let items=this.pzgl.wl9005.headers;
                let data=this.pzgl.wl9005.data;
                for(let field in items){
                    if(!data[field]&&items[field].required){
                        let msg=items[field].error||`请填写${items[field].label}`;
                        this.warnMsg(msg);
                        return false;
                    }
                }
                let flag=fco.open().update("pzgl").set().one(data).execute();
                if(flag){
                    this.successMsg("修改成功！");
                    this.pzgl.wl9005.show=false;
                    this.pzgl.loading=true;
                    this.loadPzgl(()=>{
                        this.pzgl.loading=false;
                    },1);
                }else{
                    fco.msg(this.errorMsg);
                }
            },
            downWl9005(){
                let file=fco.open().select().from("File").where(`is_deleted=0 and name='物料字段填写模板' order by createdate desc limit 1`).one();
                fco.downloadFile(file.id);
            },
            wl9005queryWlz(keyword){
                this.myconsole().log("wl9005queryWlz",keyword);
                let options=fco.open().select("wlzms as label,name as value")
                    .from("jgscwlz").where(`wlzms like '%${keyword}%'`).list();
                this.pzgl.wl9005.headers.wlz.options=options;
            },
            is9006(header,item){
                let authRole=this.pzgl.userInfo.role=="2024E53657FBCAB0QRk4";//判断角色
                let gly=this.pzgl.userInfo.role=="2023DF0AF2DE06CeXcM0";//判断角色
                // let yes=(authRole||gly)&&item.wlbh=='9000000006'&&header.field=="name"&&item.wlsycb!=0&&item.spzt!="审批中" && item.sl>0;
                let yes=(authRole||gly)&&item.wlbh=='9000000006'&&header.field=="name"&&item.spzt!="审批中" && item.sl>0;
                if(item.spzt=="审批完成"&&item.sl==0&&item.bghsl==0){
                    yes=false;
                }
                return yes;
            },
            dbwlSplitAble(header,item){
                let xmxxymxzbs =  this.pzgl.xmxx.ymxzbs;
                let yes=header.field=="name"&&item.wlsjlx=="打包物料"&&item.spzt!="审批中"&&item.dbwlsfycf!="是" && xmxxymxzbs !="" && xmxxymxzbs != undefined;
                return yes;
            },
            splitCfwlAble(header,item){
                let href= window.location.href;
                this.myconsole().log("href=",href);
                let yes= item.sl>1 && header.field=="sl" &&  item.wlzt !='已发货' &&item.spzt!="审批中" && item.wlsx=='项目物料' &&  item.kzear !='X';
                return yes;
            },
            splitZjwlAble(header,item){
                let href= window.location.href;
                this.myconsole().log("href=",href);
                let yes= header.field=="wlbh" && item.zjtsbs =='1';
                // if(header.field=="name" ){
                //     console.log(item.zjtsbs);
                // }
                return yes;
            },
            split9006(row){
                this.pzgl.wl9006.parent=row;
                this.pzgl.wl9006.show=true;
            },
            splitDbwl(row){
                this.pzgl.dbwl.parent=row;
                this.pzgl.dbwl.show=true;
            },

            splitCfwl(row){
                this.pzgl.cfwl.parent=row;
                this.pzgl.cfwl.show=true;
            },
            splitZjwl(row){
                this.pzgl.zjwl.parent=row;
                this.pzgl.zjwl.show=true;
            },
            search9006(option){
                let cpdm=option.cpdm;
                let incpdm="";
                if(cpdm){
                    incpdm=` and p.cpdm in ('${cpdm.join("','")}')`;
                }
                let keyword=option.keyword;
                let current=option.current;
                let cbWerks=this.pzgl.xmxx.werks;
                let size=option.size;
                let res={list:[],total:0};
                let where=`(p.name like '%${keyword}%' or p.cpdm like '%${keyword}%') and w.WERKS = '${cbWerks}' ${incpdm}  and p.is_deleted ='0' and w.is_deleted ='0'  and w.id is not null `;
                let queryCb =`p.name as name,p.cpdm as cpdm,p.matkl,w.STPRS_1 as cb,w.STPRS_1 as bzjg,p.normt,p.sblx as beskz,p.sblx as cglx,p.kxsx as sfyx,p.vendor as vendor,p.groes as groes`;
                let table = `product p left join wlgc w on w.wlmc = p.id`;
                res.list=fco.open().select(queryCb).from(table)
                    .where(`${where}  limit ${(current-1)*size},${size}`)
                    .list();
                res.total=fco.open().select(queryCb).from(table).where(where).count();
                return res;
            },
            searchDbwl(option){
                let res={
                    list:[],
                    total:0,
                };
                let cpdm=option.cpdm;
                let incpdm="";
                if(cpdm){
                    incpdm=` and p.cpdm in ('${cpdm.join("','")}')`;
                }
                option.keyword=option.keyword||this.pzgl.dbwl.parent.wlbh;
                let keyword=option.keyword;
                let current=option.current;
                let size=option.size;
                size =200;
                let wlsl=this.pzgl.dbwl.parent.sl||1;
                let columns=`p1.sllx,ifnull(syxhpzbb2.name , p1.cpdm) as cpdm,p1.name,p1.normt,p1.groes,w.sl*` + wlsl + ` as sl,p1.unit as dw,p1.matkl as wlz,syxhpzbb.jsxhyxj,ifnull(syxhpzbb.jsxhbm,p1.cpdm) pzbjsxhbm`;
                let table=`product as p left join zwl as w on w.zhucp=p.id`+
                ` left join product as p1 on w.zicp=p1.id  left join  (select * from syxhpzbb  where jsxhyxj ='1' and is_deleted ='0' group by name ) syxhpzbb  on syxhpzbb.name = p1.cpdm  left join  syxhpzbb syxhpzbb2  on syxhpzbb2.jsxhbm =p1.cpdm   and syxhpzbb2 .is_deleted ='0'   `;
                let where=`(p.name like '%${keyword}%' or p.cpdm like '%${keyword}%') ${incpdm}`+
                 ` and  p.is_deleted = '0' and  p1.is_deleted = '0' and  w.is_deleted = '0' and p1.cpdm != '3200037224'`;
                res.list=fco.open().select(columns).from(table).where(`${where} limit ${(current-1)*size},${size}`).list();
                res.total=fco.open().select(columns).from(table).where(where).count();
                res.selectAll = true;
                return res;
            },
            searchCfwl(){
                let res={
                    list:[],
                };

                let cfpzglId = this.pzgl.cfwl.parent.id;
                res.list = fco.open().select("id,sl,ifnull(fhsl,0) fhsl,ifnull(enmng,0) as enmng,wlbh,sjbm,name,concat(rsnum,'/',rspos) as ylbh,ifnull(pc,'暂不采购') as pc,pzgl.cgzt").from("pzgl").where(`id='${cfpzglId}' and is_deleted='0'`).list();
                this.pzgl.cfwl.data = res.list;
                return res;
                
            },
            searchZjwl(){
                let res={
                    list:[],
                };
                let zjpzglId = this.pzgl.zjwl.parent.id;
                let wlbh = this.pzgl.zjwl.parent.wlbh;
                let name = this.pzgl.zjwl.parent.name;
                
                let pzglzjpzSql = `select '${wlbh}' as zjwlbh,'${name}' as zjwlmc,zjpz.material,zjpz.withdrawn_quantity,zjpz.base_uom,req_quan,req_quan,product.name as wlms from zjpz left join product on product.cpdm =zjpz.MATERIAL and product.is_deleted ='0' where pzgl='${zjpzglId}' and zjpz.is_deleted='0' `;


                res.list = fco.open().select().from("pzgl").sql(pzglzjpzSql);

                // res.list = fco.open().select("'"+wlbh +"' as zjwlbh,'"+name +"' as zjwlmc,zjpz.*").from("zjpz").where(`pzgl='${zjpzglId}' and is_deleted='0'`).list();
                
                return res;
            },
            close9006(){
                this.pzgl.wl9006.show=false;
            },
            closeDbwl(){
                this.pzgl.dbwl.show=false;
            },
            closeCfwl(){
                this.pzgl.cfwl.show=false;
            },
            closeZjwl(){
                this.pzgl.zjwl.show=false;
            },
            searchInput9006(keyword){
                this.myconsole().log("searchInput9006",keyword);
                let txt=this.pzgl.pasteText;
                let arr1=txt.split("\r\n");
                let arr2=keyword.split(" ");
                this.myconsole().log("pasteWl",keyword.split(" "));
                let isWlbm=arr1.slice(0,arr1.length-1).join()==arr2.join();
                let res={list:[],total:0,doSet:()=>{}};
                if(isWlbm){
                    let option={keyword:"",cpdm:arr2,current:1,size:10};
                    res=this.search9006(option);
                    res.doSet=v=>{
                        v.keyword=arr2.join();
                    };
                    return res;
                }
                this.myconsole().log("searchInput9006",isWlbm,arr1,arr2);
                return res;
            },
            searchInputDbwl(keyword){
                this.myconsole().log("searchInputDbwl",keyword);
                let txt=this.pzgl.pasteText;
                let arr1=txt.split("\r\n");
                let arr2=keyword.split(" ");
                this.myconsole().log("pasteWl",keyword.split(" "));
                let isWlbm=arr1.slice(0,arr1.length-1).join()==arr2.join();
                let res={list:[],total:0,doSet:()=>{}};
                if(isWlbm){
                    let option={keyword:"",cpdm:arr2,current:1,size:10};
                    res=this.searchDbwl(option);
                    res.doSet=v=>{
                        v.keyword=arr2.join();
                    };
                    return res;
                }
                this.myconsole().log("searchInputDbwl",isWlbm,arr1,arr2);
                return res;
            },
            save9006(){
                let items = this.pzgl.wl9006.imp.data;
                let obj = {close:true};
                this.pzgl.wl9006.imp.percent.value = 0;
                this.pzgl.wl9006.imp.percent.text="正在保存数据";

                if(items.length==0){
                    this.warnMsg("请选择物料！");
                    obj.close=false;
                    this.pzgl.wl9006.imp.percent.value = 100;
                    this.pzgl.wl9006.imp.percent.text="";
                    return ;
                }
                if(this.pzgl.wl9006.hjcbsz == null || this.pzgl.wl9006.hjcbsz == '' || this.pzgl.wl9006.hjcbsz == undefined){
                  this.warnMsg("请填写核减成本数字！");
                  this.pzgl.wl9006.imp.percent.value = 100;
                    this.pzgl.wl9006.imp.percent.text="";
                  return;
                }
                let sum=0;
                let xhsl = 1;
                for(let item of items){
                    item.cb=item.cb||0;
                    if(!item.sl){
                        this.warnMsg("请填写选中物料的数量！");
                        obj.close=false;
                        this.pzgl.wl9006.imp.percent.value = 100;
                    this.pzgl.wl9006.imp.percent.text="";
                        return ;
                    }

                    if(item.matkl && item.matkl=='10410'  && (item.ysj==undefined || item.ysj=="")){
                        this.warnMsg("第"+xhsl+"行，请填写物料预算价！");
                        obj.close=false;
                        this.pzgl.wl9006.imp.percent.value = 100;
                        this.pzgl.wl9006.imp.percent.text="";
                        return ;
                    }

                    xhsl ++;
                }
                sum = this.pzgl.wl9006.hjcbsz

                if(sum==0){
                    this.warnMsg("请填写核减成本数字！");
                    obj.close=false;
                    this.pzgl.wl9006.imp.percent.value = 100;
                    this.pzgl.wl9006.imp.percent.text="";
                    return ;
                }

                let userId=this.pzgl.userId;
                let xmid=this.pzgl.xmid;
                let parent=this.pzgl.wl9006.parent;
                let wlsycb=parent.wlsycb||0;
                let htbh=parent.htbh;
                let cpx=parent.cpx;
                this.myconsole().log("save9006",wlsycb,sum);
                // if(sum>wlsycb*1){
                //     this.warnMsg("拆分物料总成本不能大于被拆分物料剩余成本");
                //     obj.close=false;
                // }else{
                    let w2p=this.pzgl.wl.wl2pzgl;
                    let list=[];
                    for(let item of items){
                        let data={CCObjectAPI:"pzgl",wl9006:parent.id};
                        data.lastmodifybyid=userId;
                        data.createbyid=userId;
                        data.xmxx=xmid;
                        for(let w in w2p){
                            let p=w2p[w];
                            data[p.pzgl]=item[w];
                        }
                        data.wlzcb=item.cb*item.sl;
                        data.wlsx="项目物料";
                        data.htbh=htbh;
                        data.cpx=cpx;
                        data.sfct=item.sfct||"非成套";
                        data.fpzgl=parent.id;
                        data.hetsl=item.sl;
                        if( item.matkl && item.matkl =='10410'){
                            data.ysj=item.ysj;
                        }
                        

                        list.push(data);
                    }
                    let flag=fco.open().insert("pzgl").values(list).execute();

                    if(flag){
                        this.successMsg("物料拆分保存成功！");
                        let data = {CCObjectAPI:"pzgl",id:parent.id,wlsycb:wlsycb-sum};
                        fco.open().update("pzgl").set().one(data).execute();

                        this.pzgl.wl9006.show=false;
                        this.pzgl.loading=true;
                        this.loadPzgl(()=>{
                            this.pzgl.loading=false;
                        },1);
                    }else{
                        this.errorMsg(fco.message);
                    }
                    obj.close=true;
                // }
            },
            saveDbwl(items,obj){
                this.isConfirmDisabled = true;
                if(items.length==0){
                    this.warnMsg("请选择物料！");
                    obj.close=false;
                    this.isConfirmDisabled = false;
                    return ;
                }
                for(let item of items){
                    item.cb=item.cb||0;
                    if(!item.sl){
                        this.warnMsg("请填写选中物料的数量！");
                        obj.close=false;
                        this.isConfirmDisabled = false;
                        return ;
                    }
                }

                let userId=this.pzgl.userId;
                let xmid=this.pzgl.xmid;
                let parent=this.pzgl.dbwl.parent;
                let htbh=parent.htbh;
                let cpx=parent.cpx;
                let w2p=this.pzgl.wl.wl2pzgl;
                let list=[];
                for(let item of items){
                    let data={CCObjectAPI:"pzgl"};
                    data.lastmodifybyid=userId;
                    data.createbyid=userId;
                    data.xmxx=xmid;
                    for(let w in w2p){
                        let p=w2p[w];
                        data[p.pzgl]=item[w];
                    }
                    data.wlsx="项目物料";
                    data.htbh=htbh;
                    data.cpx=cpx;
                    data.sfct=item.sfct||"非成套";
                    data.fpzgl=parent.id;
                    data.hetsl=item.sl;
                    data.wlsjlx=item.sllx;
                    list.push(data);
                    /*data.type="empty";
                    data.id="split1";
                    this.pzgl.data.push(data);*/
                }
                //parent.dbwlsfycf="是";

                cs.executeSql
                    .cqlQuery("pzgl",`select sl from pzgl where id ='${parent.id}' and sl >0 `)
                    .then((data)=>{
                        let arr=data.data;
                        if(arr.length <1 ){
                            this.errorMsg("数据已更新，请刷新后再操作。");
                            return ;
                        }else{
                            let flag=fco.open().insert("pzgl").values(list).execute();

                            if(flag){
                                this.successMsg("物料拆分保存成功！");
                                let data = {CCObjectAPI:"pzgl",id:parent.id,dbwlsfycf:"是",sl:0};
                                fco.open().update("pzgl").set().one(data).execute();
                                // cs.openCall("Pzglsave","updateDbwlSlToSap",parent.id);
                                let ceshi = {
                                    className: 'DbwlupdateUtil',
                                    methodName: 'updateDbwlSlByPzglid',
                                    params: [
                                    {
                                        argType: 'java.lang.String',
                                        argValue: parent.id
                                    }
                                    ],
                                }

                                this.getAxios(
                                    window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
                                    ceshi,(res) => {
                                    if (res.returnInfo) {
                                        this.$message.error(res.returnInfo);
                                    } else {
                                        console.log(res)
                                    }
                                    })


                                this.pzgl.wl9006.show=false;
                                
                                this.pzgl.loading=true;
                                this.loadPzgl(()=>{
                                    this.pzgl.loading=false;
                                },1);
                                this.isConfirmDisabled = false;
                            }else{
                                this.errorMsg(fco.message);
                            }
                            obj.close=true;
                            }
                    });


                
            },
            saveCfwl(items,obj){
                this.isCfConfirmDisabled = true;
                items = this.pzgl.cfwl.data;
                if(items.length==0){
                    this.warnMsg("请选择物料！");
                    obj.close=false;
                    this.isConfirmDisabled = false;
                    return ;
                }
                for(let item of items){
                    let ylbh =item.ylbh;
                    let pc =item.pc;
                    let cgzt =item.cgzt;
                    
                    if(ylbh != "" && ylbh != undefined  && (pc == "暂不采购" && cgzt!='1'))
                    {
                        this.warnMsg("请先维护拆分物料批次！");
                        
                        return;
                    }
                    
                    if(!item.cfsl){
                        this.warnMsg("请填写拆分数量！");
                        obj.close=false;
                        this.isCfConfirmDisabled = false;
                        return ;
                    }

                    if(item.cfsl*1 <= 0){
                        this.warnMsg("拆分数量必须大于0！");
                        obj.close=false;
                        this.isCfConfirmDisabled = false;
                        return ;
                        
                    }

                    if(item.cfsl*1 >= item.sl*1){
                        this.warnMsg("拆分数量必须小于原数量！");
                        obj.close=false;
                        this.isCfConfirmDisabled = false;
                        return ;

                    }

                    if(item.cfsl*1 > (item.sl*1 - item.fhsl*1)){
                        this.warnMsg("拆分后数量不能小于发货数量！");
                        obj.close=false;
                        this.isCfConfirmDisabled = false;
                        return ;

                    }

                    if(item.cfsl*1 > (item.sl*1 - item.enmng*1)){
                        this.warnMsg("拆分后数量不能小于提货数！");
                        obj.close=false;
                        this.isCfConfirmDisabled = false;
                        return ;

                    }

                    let Pzglsavecf = {
                    className: 'Pzglsave',
                    methodName: 'cfwlslbypzglid',
                    params: [
                        {
                            argType: 'java.lang.String',
                            argValue: item.id
                        },
                        {
                            argType: 'java.lang.String',
                            argValue: item.cfsl
                        }
                        ,
                        {
                            argType: 'java.lang.String',
                            argValue: item.sl
                        }
                        ],
                    }

                    this.getAxios(
                        window.$CCDK.CCConfig.getSvc()['ccex-apitsf'] + '/api/openCall/common',
                        Pzglsavecf,
                        (res) => {
                            if (res.data) {
                                this.$message.error(res.data);
                                this.pzgl.loading=true;
                                // this.closeCfwl();
                                this.loadPzgl(()=>{
                                    this.pzgl.loading=false;
                                },1);
                            } else {
                                this.$message.error(res.data);
                                this.pzgl.loading=true;
                                obj.close=false;
                                this.loadPzgl(()=>{
                                    this.pzgl.loading=false;
                                },1);
                            }
                        })      

                }
                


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
            showImp9006(row){
                this.pzgl.wl9006.imp.show=true;
                this.pzgl.wl9006.parent=row;
            },
            saveImp9006(){
                
                // that.pzgl.wl9006.imp.percent.value=0;
                // that.pzgl.wl9006.imp.percent.text="正在保存数据";

                // this.save9006(this.pzgl.wl9006.imp.data,{close:true});
            },
            changeExcel9006(file){
                let items=[];
                let that=this;
                that.pzgl.wl9006.imp.percent.value=0;
                that.pzgl.wl9006.imp.percent.text="";
                let event={
                    progress({value,text}){
                        console.log(value,text);
                        that.pzgl.wl9006.imp.percent.value=value;
                        that.pzgl.wl9006.imp.percent.text=text;
                    },
                    read({name,list}){
                        //检查表头
                        let i=0;
                        let headers=that.pzgl.wl9006.imp.columns;
                        let headerCells=list[0];
                        that.myconsole().log(name,list,headerCells,headerCells.length);
                        for(let header of headerCells){
                            if(header==undefined){
                                continue;
                            }
                            if(header!=headers[i].header){
                                throw that.warnMsg("导入的EXCEL表头与模板不一致");
                            }
                            i++;
                        }
                        if(list.length<2){
                            throw that.warnMsg("导入的EXCEL没有数据");
                        }
                        if(name=="拆分物料"){
                            that.pzgl.wl9006.imp.percent.value=95;
                            that.pzgl.wl9006.imp.percent.text="正在检查数据是否完整";
                            //整理数据
                            for(let r=1;r<list.length;r++){
                                let cells=list[r];
                                let item={};
                                let c=0;
                                for(let cell of cells){
                                    if(cell==undefined){
                                        continue;
                                    }
                                    item[headers[c].key]=cell;
                                    c++;
                                }
                                items.push(item);
                            }
                            //数据基本校验
                            let r=1;
                            for(let item of items){
                                if(!item.name){
                                    throw that.warnMsg(`导入的EXCEL第${r}行数据物料名称不能为空`);
                                }
                                if(!item.cpdm){
                                    throw that.warnMsg(`导入的EXCEL第${r}行数据物料编码不能为空`);
                                }
                                if(!item.sl){
                                    throw that.warnMsg(`导入的EXCEL第${r}行数据数量不能为空或0`);
                                }
                                r++;
                            }
                        }

                    },
                    success(){
                        //数据基本校验
                        let cpsl={};
                        let cpdm=[];
                        for(let item of items){
                            cpdm.push(item.cpdm);
                            cpsl['bm'+item.cpdm]=item.sl;
                        }
                        let option={
                            cpdm,
                            keyword:"",
                            current:1,
                            size:items.length,
                        };
                        let res=that.search9006(option);
                        if(res.list.length>0){
                            let bm2wl={};
                            for(let item of res.list){
                                item.sl=cpsl['bm'+item.cpdm];
                                bm2wl['bm'+item.cpdm]=item;
                            }
                            for(let item of items){
                                let wl=bm2wl['bm'+item.cpdm];
                                if(wl){
                                    for(let f in wl){
                                        if(f!="sl"){
                                            item[f]=wl[f];
                                        }
                                    }
                                }
                            }
                            that.pzgl.wl9006.imp.data=items;
                            that.pzgl.wl9006.imp.percent.value=100;
                            that.pzgl.wl9006.imp.percent.text="数据读取成功";
                            that.myconsole().log("导入成功",res);
                        }else {
                            that.pzgl.wl9006.imp.percent.value=99;
                            that.pzgl.wl9006.imp.percent.text="未匹配到数据";
                        }
                    },
                    error(e){
                        that.myconsole().error("导入失败",e);
                    },
                };
                let warn=a=>{
                    throw a;
                };
                fus.excel2.imp({file:file.raw,event,warn});

            },
            downTemp9006(){
                let columns=this.pzgl.wl9006.imp.columns;
                let warn=a=>{
                    throw a;
                };
                let fileName="拆分物料模板"+(new Date().getTime());
                let sheets=[
                    {
                        name: "拆分物料",
                        columns,
                    },
                ];
                fus.excel2.exp({fileName,sheets,warn});
            },
            showFileList(item){
                if(item.type=="link"&&this.pzgl.fb.data.fbsmList){
                    return true;
                }
                return false;
            },
            showFbSelect(item,data){
                let folat = false;
                if(item.field=='lshs' || item.field=='sfljcg'  || item.field=='currency' ){
                    if(data.sl>0 && item.show){
                        folat=true;
                    }

                }else{
                    folat = true;
                }

                return folat;
            },
            elShowFileList(){
                return true;
            },
            fileTitle(item,field){
                if(item[field+"List"]&&item[field+"List"].length>0){
                    return item[field+"List"][0].filename;
                }
                return "";
            },
            fileDownable(item,field){
                return item[field]&&item[field]!="";
            },
            bgslEditable(item){
                if(item.type=="empty"&&item.wlbh=="9000000006"){
                    return false;
                }
                let gly=this.pzgl.userInfo.role=="2023DF0AF2DE06CeXcM0";//判断角色
                let ybgjy=this.pzgl.userInfo.profileId=="aaa2023CD414E7DSC6Ik";//判断角色
                let authRole=this.pzgl.userInfo.role=="2024E53657FBCAB0QRk4";//判断角色
                let fnname = item.name||"未命名分包";
                if(gly||ybgjy||authRole)
                {
                    return item.wlsx!='非标整机'&&!item.isChild
                    &&(item.wlsx!='分包' || (item.wlsx == '分包' && fnname.indexOf("关联交易") < 0 && this.pzgl.xmxx.ymxzbs=="自动生成" ))&&item.spzt!='审批中'&&item.wlzt!='已发货'
                    &&((item.wlbh=="9000000005" && item.sl !=0) || item.wlbh!="9000000005");
                }
                return item.wlsx!='非标整机'&&!item.isChild
                    &&(item.wlsx!='分包' || (item.wlsx == '分包' && fnname.indexOf("关联交易") < 0))&&item.spzt!='审批中'&&item.wlzt!='已发货'
                    &&((item.wlbh=="9000000005" && item.sl !=0) || item.wlbh!="9000000005") && item.wlbh!="9000000006" ;
            },
            wlzcbEditable(header,item){
                return header.field=="wlzcb"&&item.wlbh=="9000000006"&&(item.sl==""||item.sl==null||item.sl==undefined);
            },
            dataInput(item,header,index){
                this.myconsole().log("dataInput",header.field,item[header.field],index);
                let formatBgsl=item=>{
                    let str=item.bgsl+"";
                    let arr=["."];
                    for(let a of arr){
                        if(str.indexOf(a)>-1){
                            item.bgsl=0;
                        }
                    }
                    /*let bghsl=item.sl*1+item.bgsl*1;
                    if(bghsl<0){
                        item.bgsl=-item.sl;
                    }*/
                    item.bghsl=item.sl*1+item.bgsl*1;
                };
                if(header.field=="bgsl"){
                    if(item.wlbh=="9000000006"){
                        if(item.sl>0)
                        {
                            if(item.bgsl>0){
                            item.bgsl=0;
                            }
                            if(item.bgsl<-1){
                                item.bgsl=-1;
                            }
                        }else
                        {
                            if(item.bgsl>1){
                            item.bgsl=1;
                            }
                            if(item.bgsl<0){
                                item.bgsl=0;
                            }
                        }
                        
                    }else{
                        let items=this.pzgl.data;
                        let str=item.bgsl+"";
                        let paste={text:this.pzgl.pasteText,target:this.pzgl.pasteTarget};
                        if(paste.target=="bgsl"){
                            let a=paste.text.replace(/\s/g,"");
                            if(a==str){
                                let arr=paste.text.split("\r\n");
                                let i=index;
                                for(let v of arr){
                                    if(v){
                                        if(items[i]){
                                            items[i].bgsl=v*1;
                                            i++;
                                        }
                                    }
                                }
                                this.pzgl.pasteText="";
                                this.pzgl.pasteTarget="";
                            }
                        }
                        formatBgsl(item);

                    }
                }
            },
            splitAble(header,item){

              var flot = header.field=="sl" && item.sl>1  && (item.fhsl||0)==0 && item.id.indexOf("split")==-1 && item.spzt!='审批中' && item.wlsx=='项目物料' && item.wlbh!='9000000006' && item.wlbh!='9000000005' && item.wlzt!='已发货';
              flot = false;
              return flot;
            },
            splitPzgl(i){
                
                let item=this.pzgl.data[i];
                let rsnum =item.rsnum;
                let pc =item.pc;
                if(rsnum != "" && rsnum != undefined  && pc == "暂不采购")
                {
                    this.warnMsg("请先维护拆分物料批次！");
                    return;
                }


                let cf=item.chaifen||0;
                item.chaifen=++cf;
                let pzgl={...item};
                pzgl.pid=item.id;
                pzgl.sl=0;
                pzgl.bgsl=0;

                pzgl.fhsl=0;
                pzgl.rsnum="";
                pzgl.rspos="";
                pzgl.bghsl=pzgl.sl;
                pzgl.id="split"+item.order+"_"+item.chaifen;
                pzgl.order="";
                this.pzgl.data.splice(i+1,0,pzgl);
                this.myconsole().log("splitPzgl",pzgl.maxsl,pzgl.pid);
            },
            splitSource(item){
                this.myconsole().log("splitSource.cfsl",item.sl);
                let data=this.pzgl.data;
                let sl=0;
                for(let pzgl of data){
                    if(pzgl.pid==item.pid){
                        sl+=pzgl.sl*1;
                    }
                }
                this.myconsole().log("splitSource.zcfsl",sl);
                for(let pzgl of data){
                    if(pzgl.id==item.pid){
                        let sysl=pzgl.oldsl-sl;
                        if(sysl<1){
                            this.warnMsg("原物料数量不能小于1");
                            item.sl=pzgl.oldsl-sl+item.sl*1-1;
                            pzgl.sl=1;
                            pzgl.bghsl=pzgl.sl-pzgl.bgsl*1;
                        }else{
                            pzgl.sl=sysl;
                            pzgl.bghsl=pzgl.sl-pzgl.bgsl*1;
                            item.bghsl=item.sl*1+(item.bgsl||0);
                            this.myconsole().log("splitSource.source",pzgl.oldsl,pzgl.sl);
                        }
                        break;
                    }
                }
            },
            reOrder(){
                let data=this.pzgl.data;
                for(let i=0;i<data.length;i++){
                    data[i].order=i+1;
                }
            },
            isSplitData(header,item){
                return header.field=="sl"&&item.id.indexOf("split")>-1;
            },
            wlsxColor(wlsx){
                if(wlsx=="项目物料"){
                    return "success";
                }else if(wlsx=="非标整机"){
                    return "primary";
                }
                return "warning";
            },
            resetMenu(){
                let items=this.pzgl.menu.items;
                for(let f in items){
                    items[f].disabled=true;
                }
                let data=this.pzgl.menu.data;
                //禁用修改分包
                if(data.wlsx=="分包"){
                    this.pzgl.menu.items.xgfb.disabled=false;
                }
                //禁用变更查询
                this.pzgl.menu.items.bgcx.disabled=!this.showBgcxBtn(data);
                //删除此行（添加一行的）
                if(data.id.indexOf("new")>-1||data.id.indexOf("split")>-1){
                    this.pzgl.menu.items.delete.disabled=false;
                }
                //物料拆分
                if(data.wlsx=="项目物料"&&data.sl>1&&data.id.indexOf("split")==-1&&data.spzt!='审批中'){
                    this.pzgl.menu.items.wlcf.disabled=false;
                }
                this.pzgl.menu.items.wlcf.disabled=true;
            },
            showMenu(row,column,e){
                //e.preventDefault();
                typeof(column);
                this.myconsole().log("row",row.id);
                for(let i=0;i<this.pzgl.data.length;i++){
                    if(this.pzgl.data[i].id==row.id){
                        this.pzgl.menu.index=i;
                        break;
                    }
                }
                this.pzgl.menu.data=row;
                this.resetMenu();
                this.pzgl.menu.x=e.pageX;
                this.pzgl.menu.y=e.pageY;
                this.pzgl.menu.show=false;
            },
            hideMenu(){
                this.pzgl.menu.show=false;
            },
            menuAction(act){
                let data=this.pzgl.menu.data;
                this.myconsole().log("menuAction",act,data);
                let that=this;
                let action={
                    bgcx(){
                        that.queryXmwl(data);
                    },
                    xgfb(){
                        that.pzgl.fb.title="修改分包";
                        that.pzgl.fb.show=true;
                        that.pzgl.fb.data={...data};
                    },
                    wlcf(){
                        that.splitPzgl(that.pzgl.menu.index);
                    },
                    delete(){
                        that.removePzgl(that.pzgl.menu.index);
                    }
                };
                action[act]();
            },
            //删除功能，测试用
            delPzgl(){
                let select=this.pzgl.select;
                let ids=[]
                for(let id in select){
                    if(select[id]){
                        ids.push(id);
                    }
                }
                if(ids.length>0){
                    let flag=fco.open().delete("pzgl").ids(ids).execute();
                    if(flag){
                        this.successMsg("删除成功！");
                    }
                }else{
                    this.warnMsg("请选择要删除的数据！");
                }
            },
            dateFormat(format="yyyy-MM-dd HH:mm:ss",dateStr=""){
                //format=format||"yyyy-MM-dd HH:mm:ss";
                let obj={};
                let date=new Date();
                if(dateStr!=""){
                    date=new Date(dateStr);
                }else{
                    return "";
                }
                obj.yyyy=date.getFullYear()+"";
                obj.yy=obj.yyyy.substring(2,4);
                obj.MM=date.getMonth()+1+"";
                if(obj.MM*1<10){
                    obj.MM="0"+obj.MM;
                }
                obj.M=date.getMonth()+1+"";
                obj.dd=date.getDate()+"";
                if(obj.dd*1<10){
                    obj.dd="0"+obj.dd;
                }
                obj.d=date.getDate()+"";
                obj.HH=date.getHours()+"";
                if(obj.HH*1<10){
                    obj.HH="0"+obj.HH;
                }
                obj.mm=date.getMinutes()+"";
                if(obj.mm*1<10){
                    obj.mm="0"+obj.mm;
                }
                obj.ss=date.getSeconds()+"";
                if(obj.ss*1<10){
                    obj.ss="0"+obj.ss;
                }
                let fields=format.replace(/\W/g,"@").split("@");
                let arr=format.replace(/\w/g,"#").split("#");
                let symbol=[];
                for(let a of arr){
                    if(a!=""){
                        symbol.push(a);
                    }
                }
                let str="";
                let i=0;
                for(let f of fields){
                    if(f==""){
                        continue;
                    }
                    str+=obj[f]
                    if(i<symbol.length){
                        str+=symbol[i++];
                    }
                }
                return str;
            },
            pasteWl(){
                let txt=this.pzgl.pasteText;
                let arr1=txt.split("\r\n");
                let keyword=this.pzgl.wl.keyword;
                let arr2=keyword.split(" ");
                this.myconsole().log("pasteWl",keyword.split(" "));
                let isWlbm=arr1.slice(0,arr1.length-1).join()==arr2.join();
                if(isWlbm){
                    this.pzgl.wl.keyword=arr2.join();
                    this.listProductInCpdm();
                }
                this.myconsole().log("pasteWl",isWlbm,arr1,arr2);
            },
            cancelSelectWl(){
                this.pzgl.wl.show=false;
                this.pzgl.wl.keyword="";
            },
            wlBeforeClose(done){
                this.pzgl.wl.keyword="";
                done();
            },
            pasteListener(){
                let that=this;
                window.addEventListener("paste",(e)=>{
                    let data=e.clipboardData||window.clipboardData;
                    let txt=data.getData("text/plain");
                    that.pzgl.pasteText=txt;
                    that.pzgl.pasteTarget=e.target.name;
                    this.myconsole().log("pasteListener",txt,this.pzgl.pasteTarget);
                },false);
            },
            pzglOptions(field,index){
                //let isCurrentCpx=this.pzgl.htbhIndex==index;
                if(field=="cpx"){
                    /*if(isCurrentCpx){
                        return this.pzgl.options[field];
                    }else{
                        return [];
                    }*/
                    return this.pzgl.options[field+index];
                }
                return this.pzgl.options[field];
            },
            loadCpxOptions(){
                let obj={};
                let xmid=this.pzgl.xmid;
                let list=fco.open().select().from("xmcpx").where(`xm='${xmid}' and is_deleted='0' and name !=''`).list();

                    for(let item of list){
                    if(!obj[item.htbh]){
                        obj[item.htbh]=[];
                    }
                    obj[item.htbh].push(item.name);
                }
                
                return obj;
            },
            dataChange(name,field,data,index){
                let type=name+"_"+field;
                let value=data[field];
                this.myconsole().log("dataChange",name,field,data,index);
                this.myconsole().log("dataChange",name,field,value,index);
                if(type=="fb_name"){
                    let items=this.pzgl.fb.items;
                    for(let headers of items){
                        for(let header of headers){
                            if(header.field=="fbsm"){
                                header.required=value.indexOf("关联交易")==-1;
                            }

                            if(header.field == "lshs"){
                                header.show=value!="服务分包-（灵活用工分包）";
                            }

                        }




                    }
                    this.fbmc2fblx();


                }else if(type=="pzgl_sfct" || type=="pzgl_cpx" || type=="pzgl_htbh"){
                    let data=this.pzgl.data;
                    let select=this.pzgl.select;
                    for(let item of data){
                        if(select[item.id] != undefined){
                            //item.sfct=data[index].sfct;
                            item[field]=data[index][field];
                        }
                    }
                    if(type=="pzgl_htbh"){
                        let userId=this.pzgl.userId;
                        let cpxs=[];
                        let xmid=this.pzgl.xmid;
                        let tj='and htbh is null';
                        if(data.htbh){
                            tj=`and htbh='${data.htbh}'`;
                        }
                        tj+=` and id in (select xmcpx from xmcy where cy='${userId}' and xm='${xmid}')`;
                        tj="";
                        let list=fco.open().select().from("xmcpx").where(`xm='${xmid}' and is_deleted ='0' and name != '' ${tj}`).list();
                        for(let item of list){
                            cpxs.push(item.name);
                        }
                        this.pzgl.options['cpx'+index]=cpxs;
                        this.pzgl.htbhIndex=index;
                    }
                }
            },
            uploadParams(){
                return {hostname:"",token:""};
            },
            exportPzgl(){
                let headers=[];
                let fliter=",成套地点,工厂编码,变更查询,";
                for(let header of this.pzgl.header){
                    if(fliter.indexOf(","+header.title+",")>-1){
                        continue;
                    }
                    headers.push({label:header.title,field:header.field});
                }
                let list=[...this.pzgl.data];
                for(let item of list){
                    for(let f in item){
                        let val=item[f];
                        if(val==null||val==undefined){
                            item[f]="";
                        }
                    }
                }
                fus.excel("配置管理")
                    .headers(headers)
                    .data(list)
                    .exp();
            },
            exportPzgl2(){
                let id=this.pzgl.xmid;                        
                let pzglSql = `select fhsl,wlzcb,wlsycb,ybxh,jscs,dw,fatsj,sfbj,kcqk,wlsx,concat(banfn,'/',bnfpo) as cgsqxx,name,wlbh,sjbm,zjbm,htbh,cpx,pc,bgsl,sl,hetsl,wzdhrq,jhccrq,enmng,rksl,cgzq,frgdt,wlxqrq,wlzt,concat(rsnum,'/',rspos) as ylbh from pzgl where xmxx='${id}' and (sl<>0 or (sl=0 and bgsl is not null ))  and is_deleted=0 and wlsx in ('项目物料','非标整机') order by wlsx,zjbm,wlzt,wlbh `;
                // this.hlsData.loading.state=true;

                // let href= window.location.href;
                // if(true){
                    pzglSql = `select * from ( select fhsl,wlzcb,wlsycb,ybxh,jscs,dw,fatsj,sfbj,kcqk,wlsx,concat(banfn,'/',bnfpo) as cgsqxx,name,wlbh,sjbm,zjbm,htbh,cpx,pc,bgsl,sl,hetsl,wzdhrq,jhccrq,enmng,rksl,cgzq,frgdt,wlxqrq,wlzt,concat(rsnum,'/',rspos) as ylbh from pzgl where xmxx='${id}' and (sl<>0 or (sl=0 and bgsl is not null ))  and is_deleted=0 and wlsx in ('项目物料','非标整机') union all

select "" as fhsl,"" as wlzcb,"" as wlsycb,"" as ybxh,"" jscs,"" dw,"" fatsj,"" sfbj,"" kcqk ,"非标整机明细" as wlsx,"" as cgsqxx,product.name as name,zjpz.material,"" sjbm,pzgl.wlbh zjbm,"" htbh,"" cpx,"" pc,"" bgsl, req_quan as sl,"" as  hetsl,"" wzdhrq,"" jhccrq,withdrawn_quantity enmng,"" rksl, "" cgzq,"" frgdt,"" wlxqrq,"" wlzt,concat(RESERVATION_NUMBER,'/',RESERVATION_ITEM) as ylbh  from zjpz left join pzgl on pzgl.id = zjpz.pzgl left join  xmxx on xmxx.id = pzgl.xmxx left join product on product.cpdm=zjpz.material and product.is_deleted ='0'  where zjpz.is_deleted ='0' and xmxx.id='${id}'  )  a   order by wlsx<>'分包',wlsx<>'项目物料',wlsx<>'整机',wlsx<>'培训',zjbm,wlzt,wlbh  `;

                // }

                let config={
                    v:this,
                    fus:fus,
                    fileName:"配置管理",
                    sheets:[{
                
                        name: "配置管理",
                columns: [
                        {
                            key:"name",
                            header:"物料名称",
                        },
                        {
                            key:"wlbh",
                            header:"物料编码",
                        },
                        {
                            key:"sjbm",
                            header:"技术型号",
                        },
                        {
                            key:"zjbm",
                            header:"整机编码",
                        },
                        
                        {
                            key:"htbh",
                            header:"合同编号",
                        },
                        {
                            key:"cpx",
                            header:"产品线",
                        },
                        {
                            key:"pc",
                            header:"批次",
                        },
                        {
                            key:"sfct",
                            header:"是否成套",
                        },
                        
                        {
                            key:"hetsl",
                            header:"合同数量",

                        },
                        {
                            key:"sl",
                            header:"当前数量",

                        },
                        {
                            key:"bgsl",
                            header:"变更数量",
                        },
                        {
                            key:"jhccrq",
                            header:"计划出厂日期",
                        },
                        {
                            key:"wzdhrq",
                            header:"要求物资到货日期",
                        },
                        {
                            key:"rksl",
                            header:"入库数量"
                        },
                        {
                            key:"fhsl",
                            header:"申请发货数量",
                        },
                        {
                            key:"ENMNG",
                            header:"提货数",
                        },
                        {
                            key:"wlzt",
                            header:"发货状态"
                        },
                        {
                            key:"wlxqrq",
                            header:"采购申请创建参考日期",
                        },
                        {
                            key:"frgdt",
                            header:"采购下达时间"
                        },
                        {
                            key:"cgzq",
                            header:"采购周期（天）",
                        },
                        {
                            key:"wlzcb",
                            header:"物料总成本",
                        },
                        {
                            key:"wlsycb",
                            header:"物料剩余成本",

                        },
                        {
                            key:"ybxh",
                            header:"型号"
                        },
                        {
                            key:"jscs",
                            header:"技术参数"
                        },
                        {
                            key:"dw",
                            header:"单位",
                        },
                        {
                            key:"fatsj",
                            header:"FAT日期",
                        },
                        {
                            key:"sfbj",
                            header:"是否备件",
                        },
                        {
                            key: "kcqk",
                            header: "库存属性",

                        },
                        {
                            key: "cgsqxx",
                            header: "采购申请信息",

                        },
                        {
                            key: "ylbh",
                            header: "预留编号",

                        },
                        {
                            key:"wlsx",
                            header:"物料属性",
                        }
                ],
                data:fco.open().select().from("pzgl").sql(pzglSql),
            }],
                    warn(s){
                        throw s;
                    },
                };
                
                // exportConfig(config);
                if(config.sheets.length>0){
                    fus.excel2.exp(config);
                    // this.hlsData.loading.state=false;
                    // fus.closeDialog(this.elePropObj.dialogTitle);
                }
            },
            exportPzgl3(){
                let id=this.pzgl.xmid;
                let pzglSql = `select * from pzgl where htxfxmbh= (select id from htxfcb where xmxx='${id}')   and is_deleted=0  order by wlsx,zjbm,wlzt,wlbh `;
                // this.hlsData.loading.state=true;
                let config={
                    v:this,
                    fus:fus,
                    fileName:"配置管理",
                    sheets:[{
                        name: "配置管理",
                columns: [
                        {
                            key:"name",
                            header:"物料名称",
                        },
                        {
                            key:"wlbh",
                            header:"物料编码",
                        },
                        {
                            key:"zjbm",
                            header:"整机编码",
                        },
                        {
                            key:"sjbm",
                            header:"技术型号",
                        },
                        {
                            key:"htbh",
                            header:"合同编号",
                        },
                        {
                            key:"cpx",
                            header:"产品线",
                        },
                        {
                            key:"pc",
                            header:"批次",
                        },
                        {
                            key:"sfct",
                            header:"是否成套",
                        },
                        
                        {
                            key:"hetsl",
                            header:"合同数量",

                        },
                        {
                            key:"sl",
                            header:"当前数量",

                        },
                        {
                            key:"bgsl",
                            header:"变更数量",
                        },
                        {
                            key:"jhccrq",
                            header:"计划出厂日期",
                        },
                        {
                            key:"wzdhrqnew",
                            header:"要求物资到货日期",
                        },
                        {
                            key:"rksl",
                            header:"入库数量"
                        },
                        {
                            key:"fhsl",
                            header:"已发货数量",
                        },
                        {
                            key:"wfhsl",
                            header:"未发货数量",
                        },
                        {
                            key:"wlzt",
                            header:"发货状态"
                        },
                        {
                            key:"wlxqrq",
                            header:"采购申请创建参考日期",
                        },
                        {
                            key:"frgdt",
                            header:"采购下达时间"
                        },
                        {
                            key:"cgzq",
                            header:"采购周期（天）",
                        },
                        {
                            key:"wlzcb",
                            header:"物料总成本",
                        },
                        {
                            key:"wlsycb",
                            header:"物料剩余成本",

                        },
                        {
                            key:"ybxh",
                            header:"型号"
                        },
                        {
                            key:"jscs",
                            header:"技术参数"
                        },
                        {
                            key:"dw",
                            header:"单位",
                        },
                        {
                            key:"fatsj",
                            header:"FAT日期",
                        },
                        {
                            key:"sfbj",
                            header:"是否备件",
                        },

                        {
                            key: "kcqk",
                            header: "库存属性",

                        },
                        {
                            key:"wlsx",
                            header:"物料属性",
                        }
                ],
                data:fco.open().select().from("pzgl").sql(pzglSql),
            }],
                    warn(s){
                        throw s;
                    },
                };
                
                // exportConfig(config);
                if(config.sheets.length>0){
                    fus.excel2.exp(config);
                    // this.hlsData.loading.state=false;
                    // fus.closeDialog(this.elePropObj.dialogTitle);
                }
            },
            showTooltip(header){
                if(header.isSelect){
                    return false;
                }
                return true;
            },
            warnMsg(msg){
                if(top.$CCDK){
                    top.$CCDK.CCMessage.showMessage(msg);
                }else{
                    this.$message({
                        message: msg,
                        type: 'warning',
                        offset:50
                    });
                }
                return msg;
            },
            successMsg(msg){
                if(top.$CCDK){
                    top.$CCDK.CCMessage.showMessage(msg);
                }else{
                    this.$message({
                        message: msg,
                        type: 'success',
                        offset:50
                    });
                }
                return msg;
            },
            errorMsg(msg) {
                if(top.$CCDK){
                    top.$CCDK.CCMessage.showMessage(msg);
                }else{
                    this.$message({
                        message: msg,
                        type: 'error',
                        offset: 50
                    });
                }
                return msg;
            },
            myconsole() {
                if (fus.isLocal()) {
                    return console;
                }
                return {
                    log(){},
                    warn(){},
                    table(){},
                };
            }
            //自定义方法结束
        }
    };
</script>
<style>
    .order{
        text-align: center;
    }
    .data{
        white-space: nowrap;
    }
    .pzgl{
        margin-top: 10px;
    }
    .noborder{
        width: 99%;
        border: none;
    }
    .noborder td{
        border:none;
        white-space: nowrap;
        padding: 0 5px;
    }
    .pzglxmwl{
        width: auto !important;
    }
    .pzgl .center{
        text-align: center;
        margin: auto;
    }
    .pzgl [colspan="17"]>div.cell{
        overflow: visible;
    }
    .pzgl .el-input__inner[type="number"],[aria-label] [type="number"]{
        padding-right:0px;
    }
    .pzgl .pzglMenu{
        width:120px;
        position:absolute;
        z-index:30002;
    }
    .pzgl .menuItem{
        padding: 5px 0;
    }
    .pzgl [colspan="21"] .cell{
        width:100%!important;
    }
    .wl9006-item{
        padding:5px;
    }
    .wl9006-text-right{
        text-align: right;
    }
        .row-red
    {
      background:red !important; /* 你想要的任何样式 */
    }
    .row-yellow
    {
      background:yellow !important;
    }
</style>
