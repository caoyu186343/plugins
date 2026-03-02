<template>
    <div class="ding-main" v-loading="dingpan.loading">
        <el-tabs type="border-card" v-model="dingpan.tab" @tab-click="changeTab">
            <el-tab-pane label="文件管理" name="list">
                <el-row>
                    <el-col class="ding-btns">
                        <el-button type="primary"
                                   icon="el-icon-upload"
                                   :size="dingpan.size.button"
                                   @click="uploadFile"
                        >上传文件</el-button>
                        <el-button icon="el-icon-folder-add"
                                   :size="dingpan.size.button"
                                   @click="makeDir"
                        >新建文件夹</el-button>
                        <el-button type="danger"
                                   icon="el-icon-delete"
                                   :size="dingpan.size.button"
                                   @click="delFile(-1);"
                                   v-if="dingpan.selection.length>0"
                        >删除</el-button>
                        <el-button type="warning"
                                   icon="el-icon-edit"
                                   :size="dingpan.size.button"
                                   @click="renameFile"
                                   v-if="dingpan.selection.length==1"
                        >重命名</el-button>
                    </el-col>
                    <el-col class="ding-btns">
                        <el-button type="text" icon="el-icon-refresh" @click="listCurrent"></el-button>
                        <el-divider direction="vertical"></el-divider>
                        <el-link :underline="false"
                                 class="ding-current"
                                 v-for="(path,index) in dingpan.path"
                                 :key="index"
                                 @click="listParent(path,index);"
                        >
                            {{path.name}}&nbsp;<i class="el-icon-arrow-right"></i>&nbsp;
                        </el-link>
                    </el-col>
                    <el-col>
                        <el-table ref="fileTable"
                                  :data="dingpan.list"
                                  :size="dingpan.size.table"
                                  @selection-change="selectFile"
                                  height="60vh"
                                  border
                                  stripe
                        >
                            <el-table-column type="selection" width="55" align="center">
                            </el-table-column>
                            <el-table-column v-for="(header,index) in dingpan.headers"
                                             :key="index"
                                             :label="header.label"
                                             :width="header.width"
                            >
                                <template slot-scope="scope">
                                    <el-tooltip effect="dark" :content="scope.row[header.field]" placement="top-start">
                                        <div v-if="header.field=='name'" :class="'ding-icon '+scope.row.icon" style="white-space: nowrap;">
                                            <el-link v-if="scope.row.type=='FOLDER'"
                                                     @click="listFile(scope.row);"
                                            >{{scope.row.name}}</el-link>
                                            <el-link v-else
                                                     @click="previewFile(scope.row);"
                                            >{{scope.row.name}}</el-link>
                                        </div>
                                        <div v-else style="white-space: nowrap;">{{scope.row[header.field]}}</div>
                                    </el-tooltip>
                                </template>
                            </el-table-column>
                            <el-table-column label="操作" width="150" align="center">
                                <template slot-scope="scope">
                                    <el-button v-if="scope.row.type=='FILE'" type="primary" :size="dingpan.size.button" @click="downFile(scope.row);">下载</el-button>
                                </template>
                            </el-table-column>
                            <div slot="empty">
                                <el-link :underline="false">
                                    此目录还没有
                                </el-link>
                                <el-link type="primary"
                                         @click="uploadFile"
                                         :underline="false"
                                >上传文件</el-link>
                            </div>
                        </el-table>
                    </el-col>
                </el-row>
            </el-tab-pane>
            <el-tab-pane label="上传文件" name="upload">
                <el-row :gutter="10">
                    <el-col :span="7">
                        <el-upload :action="dingpan.upload.action"
                                   :data="dingpan.upload.params"
                                   :headers="dingpan.upload.header"
                                   :on-success="uploadSuccess"
                                   :on-error="uploadError"
                                   :on-progress="uploadProgress"
                                   :before-upload="beforeUpload"
                                   :show-file-list="false"
                                   drag
                                   multiple
                        >
                            <i class="el-icon-upload"></i>
                            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                        </el-upload>
                    </el-col>
                    <el-col :span="17">
                        <el-table ref="uploadTable"
                                  :data="dingpan.upload.list"
                                  :size="dingpan.size.table"
                                  height="60vh"
                                  border
                                  stripe
                        >
                            <template slot="empty">暂无上传历史记录</template>

                            <el-table-column type="index" label="序号" width="55" align="center">
                            </el-table-column>
                            <el-table-column v-for="(header,index) in dingpan.upload.headers"
                                             :key="index"
                                             :prop="header.field"
                                             :label="header.label"
                                             :width="header.width"
                            >
                                <template slot-scope="scope">
                                    <el-progress v-if="header.field=='percent'"
                                                 :percentage="scope.row[header.field]"
                                                 :status="scope.row.status"
                                    ></el-progress>
                                    <div v-else-if="header.field=='result'" :class="'ding-'+scope.row.status">{{scope.row[header.field]}}</div>
                                    <div v-else>{{scope.row[header.field]}}</div>
                                </template>
                            </el-table-column>
                            <div slot="append" style="padding:5px;text-align: right;" v-if="dingpan.upload.list.length>0">
                                <el-link type="primary" @click="dingpan.upload.list=[]">清空记录</el-link>
                            </div>
                        </el-table>
                    </el-col>
                </el-row>
            </el-tab-pane>
        </el-tabs>
        <el-dialog :title="dingpan.preview.title"
                   :visible.sync="dingpan.preview.show"
                   width="70%"
                   height="50vh"
                   top="5vh"
                   :destroy-on-close="true"
                   :close-on-click-modal="true"
                   :modal="true"
                   append-to-body
        >
            <div style="height:70vh;overflow: auto;text-align: center;">
                <el-image :src="dingpan.preview.img" ></el-image>
            </div>
        </el-dialog>
        <slot :data="dingpan"></slot>
    </div>
</template >
<script>
  import axios from "../../utils/http";
  import {fengerUtils as fus} from "../../utils/fengerUtils";
  import {fding as ding} from "../../utils/fding";
  import {fccopen as fco} from "../../utils/fccopen";
  import {xmxxFolders} from "../../utils/xmxx-dingpan";

  export default {
      name: "hls-dingpan",
      props: {
          elePropObj: {
              type: Object,
              default: () => ({
                  basePath:"http://43.139.224.188:8081/testApi",
                  testMobile:"13253605400",
                  username:"",
                  password:"",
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
              console:{
                  log(){},
                  warn(){},
                  table(){},
              },
              dingpan:{
                  loading:true,
                  size:{
                      input:"small",
                      table:"small",
                      button:"mini",
                  },
                  base:{
                    mobile:"17673040725",

                  },
                  user:{},
                  tab:"list",
                  preview:{
                      title:"文件预览",
                      show:false,
                      img:"",
                  },
                  upload:{
                      action:"http://43.139.224.188:8081/testApi",
                      data:{
                          mobile:"13253605400",
                          parentId:"",
                      },
                      params:{
                          fileName:"",
                          groupid:"",
                          libid:"",
                          parentid:"",
                          isFromEmail:""
                      },
                      header:{},
                      headers:[
                          {
                              field:"name",
                              label:"文件名",
                          },
                          {
                              field:"path",
                              label:"上传位置",
                          },
                          {
                              field:"percent",
                              label:"上传进度",
                          },
                          {
                              field:"result",
                              label:"上传状态",
                          },
                      ],
                      list:[],
                  },
                  path:[
                      {
                          id: "0",
                          spaceId: "001",
                          parentId: "0",
                          name: "全部文件",
                          type:"FOLDER",
                      },
                  ],
                  headers:[
                      {
                          field:"name",
                          label:"名称",
                          width:400,
                      },
                      {
                          field:"dtype",
                          label:"类型",
                          width:150,
                      },
                      {
                          field:"dsize",
                          label:"大小",
                          width:150,
                      },
                      {
                          field:"createTime",
                          label:"创建时间",
                      },
                      {
                          field:"modifiedTime",
                          label:"修改时间",
                      }
                  ],
                  cache:[],
                  list:[
                      {
                          id: "1",
                          spaceId: "001",
                          parentId: "0",
                          type: "FOLDER",
                          name: "测试文件夹",
                          extension:"",
                          size: 13560,
                          createTime: "2022-01-01T10:00:00Z",
                          modifiedTime: "2022-01-01T10:00:00Z",
                          icon:"ding-folder",
                      },
                      {
                          id: "2",
                          spaceId: "001",
                          parentId: "0",
                          type: "FILE",
                          name: "文本文件",
                          extension:"txt",
                          size: 512,
                          createTime: "2022-01-01T10:00:00Z",
                          modifiedTime: "2022-01-01T10:00:00Z",
                          icon:"ding-file",
                      },
                  ],
                  selection:[],
                  test:{
                      enable:false,
                      mobile:"13253605400",
                      act:1,
                      id:10,
                      file0:[
                          {
                              id: "1",
                              spaceId: "001",
                              parentId: "0",
                              type: "FOLDER",
                              name: "测试文件夹",
                              extension:"",
                              size: 13560,
                              createTime: "2022-01-01T10:00:00Z",
                              modifiedTime: "2022-01-01T10:00:00Z",
                              icon:"ding-folder",
                          },
                          {
                              id: "2",
                              spaceId: "001",
                              parentId: "0",
                              type: "FILE",
                              name: "文本文件",
                              extension:"txt",
                              size: 512,
                              createTime: "2022-01-01T10:00:00Z",
                              modifiedTime: "2022-01-01T10:00:00Z",
                              icon:"ding-file",
                          },
                      ],
                      file1:[
                          {
                              id: "3",
                              spaceId: "001",
                              parentId: "1",
                              type: "FOLDER",
                              name: "测试子文件夹1",
                              extension:"",
                              size: 4589500,
                              createTime: "2023-01-01T10:00:00Z",
                              modifiedTime: "2023-01-01T10:00:00Z",
                              icon:"ding-folder",
                          },
                          {
                              id: "4",
                              spaceId: "001",
                              parentId: "1",
                              type: "FOLDER",
                              name: "测试子文件夹2",
                              extension:"",
                              size: 12000,
                              createTime: "2023-01-01T10:00:00Z",
                              modifiedTime: "2023-01-01T10:00:00Z",
                              icon:"ding-folder",
                          },
                          {
                              id: "5",
                              spaceId: "001",
                              parentId: "1",
                              type: "FILE",
                              name: "PDF文件",
                              extension:"pdf",
                              size: 5120,
                              createTime: "2023-08-29T10:00:00Z",
                              modifiedTime: "2023-08-30T10:00:00Z",
                              icon:"ding-file",
                          },
                      ],
                  },
              },
              fullscreenLoading: false,
              componentInfo: {
                  component: "hls-dingpan",
                  // 按钮
                  compName: "钉盘",
                  icon: "#icon-anniu",
                  sort: 1,
                  compDesc: "集成钉盘展示操作页面",
                  /* 组件分类：
                   * private：私有组件（自己组织可见）
                   * beta：组件测试版本
                   */
                  category: "private", // public  private
                  version: "1.0.0",
              },
              style: {
                  unit: "px",
                  width: 600,
                  height: 300,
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
                  basePath:"http://43.139.224.188:8081/testApi",
                  testMobile:"13253605400",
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
            this.console.log(res)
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
                  basePath: {
                      lable: "服务器地址",
                      type: "input",
                  },
                  testMobile: {
                      lable: "测试手机号",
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
          this.mountedInit();
      },
      destroyed() {
          let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
          myDestroyed(this);
      },
      methods: {
          createdInit(){
              if(fus.isLocal()){
                  this.console=console;
              }
              fco.init().username(this.elePropObj.username).password(this.elePropObj.password).init();
              this.dingpan.user=fco.open().select().from("ccuser").id(fus.getUserId());
              let basePath="";
              let mobile="";
              if(this.isTest()){
                  this.test().initFiles();
              }else{
                  basePath=this.elePropObj.basePath;
                  let jkdz=fco.open().select("zt,lx,csdzck,zjjscdzck").from("jkdz").where("zt='启用' and is_deleted ='0' limit 1").one();
                  if(jkdz.lx=="测试"){
                      basePath=jkdz.csdzck;
                  }else{
                      basePath=jkdz.zjjscdzck;
                  }
                  let err=()=>{
                      mobile=this.dingpan.test.mobile;
                      console.warn("使用测试配置的手机号："+mobile);
                      if(this.elePropObj.testMobile){
                          mobile=this.elePropObj.testMobile;
                          console.warn("修改使用全局配置的手机号："+mobile);
                      }
                  };
                  try {
                      mobile=this.dingpan.user.mobile;
                      console.warn("使用当前用户的手机号："+mobile);
                  } catch (e) {
                      console.error(e);
                      err(e);
                  }
              }
              ding.init().username(this.elePropObj.username).password(this.elePropObj.password)
                  .basePath(basePath).mobile(mobile).init();
              this.dingpan.base={id:fus.getDetailId()};
              if(this.dingpan.base.id){
                  let xmxx=ding.loadXmxx(this.dingpan.base.id);
                  this.dingpan.base=xmxx;
              }
              this.dingpan.user=fus.getUser();
              //this.loadFile();
              let upload=ding.getUploadParams();
              this.dingpan.upload.header=upload.headers;
              this.dingpan.upload.action=upload.action;
              this.createXmxxFolder();
              if(fus.isLocal()){
                  window.fengerVue=this;
              }
          },
          mountedInit(){
              console.log("当前组件：hls_dingpan.vue");
          },
          testInsertDingFolder(){
              let res=ding.listFile().parentId().nextToken().send();
              this.console.log("testInsertDingFolder",res);
              this.formatResult(res)
                  .then(data=>{
                      let list=[];
                      let service=ding.service();
                      for(let file of data.dentries){
                          let obj=service.select().from("dingfolder").where(`name='${file.name}' and is_deleted=0`).one();
                          if(obj==null){
                              list.push({objName:"xmxx",name:file.name,folderId:file.id});
                          }
                      }
                      if(list.length>0){
                          ding.service().insert("dingfolder").values(list).execute();
                      }
                      this.dingpan.loading=false;
                  });
          },
          createXmxxFolder(){
              let xmxx=this.dingpan.base;
              let xmmcs=[xmxx.name,xmxx.post1,xmxx.zzhyms];
              let xmmc=xmmcs.join("-").replaceAll("/","／").replaceAll("*","×").replaceAll("%","×");
                let xmbh = xmxx.name.replaceAll("/","／");
              this.console.warn("createXmxxFolder",xmmc)
              let service=ding.service();
            //   let dingxm=service.select().from("dingfolder").where(`name='${xmmc}' or  and is_deleted=0`).one();
            let dingxm=service.select().from("dingfolder").where(`name like '${xmbh}%'  and is_deleted=0`).one();
              if(dingxm) {
                  console.warn("createXmxxFolder",xmmc,"已存在，无需初始化！",dingxm);
                  let root=this.dingpan.path[0];
                  root.id=dingxm.folderId;
                  root.name=xmmc;
                  this.loadFile();
                  return false;
              }
              this.dingpan.loading=true;
              let load=this.loadFile;
              let createChild=(file)=>{
                  let res=ding.createFolder().parentId(file.pid).folderName(file.name).send();
                  this.formatResult(res)
                      .then(data=>{
                          let folder=data.dentry;
                          file.id=folder.id;
                          let files=file.children||[];
                          if(files.length>0){
                              for(let item of files){
                                  item.pid=folder.id;
                                  setTimeout(()=>{
                                      createChild(item);
                                  },1000);
                              }
                          }else{
                              load();
                          }
                      })
                      .catch(e=>{
                          this.errorMsg("创建文件夹错误提示："+e);
                      });
              };
              let createXmxx=()=>{
                  let res=ding.createFolder().parentId().folderName(xmmc).send();
                  this.formatResult(res)
                      .then(data=>{
                          let folder=data.dentry;
                          let dingxm={name:xmmc,folderId:folder.id,objName:"xmxx"};
                          service.insert("dingfolder").value(dingxm).execute();
                          let root=this.dingpan.path[0];
                          root.name=xmmc;
                          root.id=folder.id;
                          for(let item of xmxxFolders){
                              item.pid=folder.id;
                              setTimeout(()=>{
                                  createChild(item);
                              },1000);
                          }
                      })
                      .catch(e=>{
                          this.errorMsg("创建文件夹错误提示："+e);
                      });
              };
              typeof(createXmxx);
              this.endLoadFile();
          },
          isTest(){
              return this.dingpan.test.enable;
          },
          infoFormat(item){
              if(item.type=="FOLDER"){
                  item.dtype="文件夹";
                  item.dsize="-";
                  item.icon="ding-folder";
              }else{
                  item.dtype=item.extension;
                  let unit=[" byte"," Kb"," Mb"," Gb"];
                  for(let s in unit){
                      let max=Math.pow(1024,s);
                      if(item.size>max){
                          let val=item.size/max;
                          if((val+"").indexOf(".")>-1){
                              val*=100;
                              val=Math.round(val)/100;
                          }
                          item.dsize=val+unit[s];
                      }
                  }
                  item.icon="ding-file";
              }
              item.createTime=fus.dateFormat("yyyy-MM-dd HH:mm:ss",item.createTime);
              item.modifiedTime=fus.dateFormat("yyyy-MM-dd HH:mm:ss",item.modifiedTime);
          },
          startLoadFile(){
              this.dingpan.loading=true;
              this.dingpan.cache=[];
          },
          endLoadFile(){
              this.dingpan.loading=false;
              let cache=this.dingpan.cache;
              cache.sort((a,b)=>{
                  let type=a.type+b.type;
                  if(type=="FOLDERFILE"){
                      return -1;
                  }
                  if(type=="FILEFOLDER"){
                      return 1;
                  }
                  if(a.name>b.name){
                      return 1;
                  }
                  if(a.name<b.name){
                      return -1;
                  }
                  return 0;
              });
              this.console.log("files.sort",cache);
              this.dingpan.list=cache;

          },
          loadFile(nextToken){
              let path=this.dingpan.path;
              let file=path[path.length-1];
              let id=file.id;
              let res=ding.listFile().parentId(id).nextToken(nextToken).send();
              if(res.result){
                  let data=res.data;
                  if(data.code&&data.code==500){
                      this.endLoadFile();
                      this.errorMsg(data.msg);
                  }else{
                      let nextToken=data.nextToken;
                      let list=data.dentries;
                      if(list.length>0){
                          for(let item of list){
                              this.infoFormat(item);
                          }
                          this.dingpan.cache=this.dingpan.cache.concat(list);
                          if(nextToken){
                              this.console.log("loadFile.nextToken",nextToken);
                              setTimeout(()=>{
                                  this.loadFile(nextToken);
                              },1000);
                          }else{
                              this.endLoadFile();
                              this.console.log("loadFile.final.list",this.dingpan.list);
                          }
                      }else{
                          this.endLoadFile();
                          this.console.log("loadFile.length.list",this.dingpan.list);
                      }
                  }
              }else{
                  this.endLoadFile();
                  this.console.log("loadFile.code.list",this.dingpan.list);
                  this.errorMsg("查询文件列表错误提示："+res.returnInfo);
              }
          },
          getCurrentFolder(){
              let path=this.dingpan.path;
              let n=path.length-1;
              return {file:path[n],index:n};
          },
          formatResult(res,success,error){
              this.console.log("formatResult",res);
              return new Promise((ok,err)=>{
                  if(res.result){
                      let data=res.data;
                      if(data&&data.code&&data.code==500){
                          this.errorMsg(data.msg);
                      }else{
                          if(success){
                              this.successMsg(success);
                          }
                          ok(data);
                      }
                  }else{
                      if(error){
                          this.errorMsg(error);
                      }
                      err(res.returnInfo);
                  }
              });
          },
          listFile(file){
              let test=this.test();
              this.console.log("listFile.file",test.string(file));
              if(file.type=="FOLDER"){
                  this.dingpan.path.push(file);
                  this.console.log("listFile.path",test.string(this.dingpan.path));
              }
              if(this.isTest()){
                  test.listFile(file);
              }else{
                  this.startLoadFile();
                  this.loadFile();
              }
          },
          listParent(file,n){
              let test=this.test();
              let path=this.dingpan.path;
              this.dingpan.path=path.slice(0,n+1);
              this.console.log("listParent.path",test.string(file),test.string(this.dingpan.path),0,n+1);
              if(this.isTest()){
                  test.listFile(file);
              }else{
                  this.startLoadFile();
                  this.loadFile();
              }
          },
          listCurrent(){
              let test=this.test();
              let file=this.getCurrentFolder();
              this.console.log("listCurrent",test.string(file.file),file.index);
              if(this.isTest()){
                  this.listParent(file.file,file.index);
              }else{
                  this.startLoadFile();
                  this.loadFile();
              }
          },
          selectFile(selection){
              this.dingpan.selection=selection;
          },
          makeDir(){
              let list=this.dingpan.list;
              let option={
                  closeOnClickModal:false,
                  inputValidator:(val)=>{
                      for(let item of list){
                          if(val==item.name){
                              return "当前目录文件名称已存在";
                          }
                      }
                      return true;
                  },
                  inputValue:"新建文件夹",
              };
              this.$prompt("输入文件夹名称：",option)
                  .then((res)=>{
                      if(this.isTest()){
                          this.test().mkdir(res.value);
                      }else{
                          this.dingpan.loading=true;
                          let file=this.getCurrentFolder().file;
                          let result=ding.createFolder().parentId(file.id).folderName(res.value).send();
                          this.formatResult(result,"文件夹新建成功。","文件夹新建失败！")
                              .then((data)=>{
                                  let file=data.dentry;
                                  this.infoFormat(file);
                                  this.dingpan.list.unshift(file);
                                  this.dingpan.loading=false;
                              })
                              .catch(e=>{
                                  this.errorMsg("创建文件夹错误提示："+e);
                              });
                      }

                  })
                  .catch(()=>{});
          },
          renameFile(){
              let file=this.dingpan.selection[0];
              let list=this.dingpan.list;
              let option={
                  closeOnClickModal:false,
                  inputValidator:(val)=>{
                      for(let item of list){
                          if(item.id==file.id){
                              continue;
                          }
                          if(val==item.name){
                              return "当前目录文件名称已存在";
                          }
                      }
                      return true;
                  },
                  inputValue:file.name,
              };
              this.$prompt("输入新名称：",option)
                  .then((res)=>{
                      if(this.isTest()){
                          this.test().rename(res.value);
                      }else{
                          let file=this.dingpan.selection[0];
                          let result=null;
                          this.dingpan.loading=true;
                          if(file.type=="FOLDER"){
                              result=ding.rename().folder().newName(res.value).fileId(file.id).send();
                          }else{
                              result=ding.rename().file(file.extension).newName(res.value).fileId(file.id).send();
                          }
                          this.formatResult(result,"重命名成功。","重命名失败！")
                              .then(()=>{
                                  this.startLoadFile();
                                  this.loadFile();
                                  this.dingpan.loading=false;
                              })
                              .catch(e=>{
                                  this.errorMsg("重命名错误提示："+e);
                              });
                      }

                  })
                  .catch(()=>{});
          },
          downFile(file){
              if(this.isTest()){
                  this.console.log("downFile",this.test().string(file));
                  this.warnMsg("正在施工...");
              }else{
                  ding.downloadFile().file(file).download();
              }
          },
          previewFile(file){
              let url=ding.previewFile(file);
              this.console.log("preview.file",url);
              if(file.name.endsWith(".jpg")){
                  this.dingpan.preview.title=file.name;
                  this.dingpan.preview.show=true;
                  this.dingpan.preview.img=url;
              }
          },
          delFile(n){
              let the="此";
              if(n==-1){
                  the="选中的"
              }
              this.$confirm(`确定删除${the}文件？`,"确认删除")
                  .then(()=>{
                      if(this.isTest()){
                          this.test().delFile(n);
                      }else{
                          let ids=[];
                          if(n==-1){
                              let files=this.dingpan.selection;
                              for(let file of files){
                                  ids.push(file.id);
                              }
                          }else{
                              let file=this.dingpan.list[n];
                              ids.push(file.id);
                          }
                          this.dingpan.loading=true;
                          let result=ding.deleteFiles().fileIds(ids).toRecycleBin().send();
                          this.formatResult(result,"删除成功。","删除失败！")
                              .then(()=>{
                                  this.startLoadFile();
                                  this.loadFile();
                                  this.dingpan.loading=false;
                              })
                              .catch(e=>{
                                  this.errorMsg("删除错误提示："+e);
                              });
                      }
                  })
                  .catch(()=>{});
          },
          uploadFile(){
              this.dingpan.tab='upload';
              this.changeTab({name:"upload"})
          },
          changeTab(tab){
              this.console.log("changeTab",tab.name);
              if(tab.name=="upload"){
                  let path=this.dingpan.path;
                  let file=path[path.length-1];
                  let data=this.dingpan.upload.data;
                  let err=()=>{
                      data.mobile=this.dingpan.test.mobile;
                  };
                  try {
                      data.mobile = this.dingpan.user.mobilePhone;
                  } catch (e) {
                      err(e);
                  }
                  data.parentId=file.id;
              }
          },
          uploadSuccess(resp,file,list){
              this.console.log("uploadSuccess",resp,file,list);
              let files=this.dingpan.upload.list;
              for(let f of files){
                  if(f.uid==file.uid){
                      if(!resp.result){
                          f.percent=90;
                          f.status="exception";
                          f.result=resp.msg;
                      }else{
                          f.percent=file.percentage*1;
                          let fileId=resp.data.fileid;
                          let service=ding.getService();
                          this.console.log("service",service);
                          let parentId=this.dingpan.upload.data.parentId;
                          let res=ding.upload().parent(parentId).file(fileId).hostname(service.url).binding(service.binding).send();
                          this.console.log("upload2class",res);
                          if(res.result){
                              f.status="success";
                              f.result="上传成功";
                          }else{
                              f.percent=95;
                              f.status="exception";
                              f.result=res.returnInfo;
                          }
                      }
                      break;
                  }
              }
              if(this.isTest()){
                this.test().uploadSuccess(file);
              }else{
                  this.startLoadFile();
                  this.loadFile();
              }
          },
          uploadError(err,file,list){
              this.console.log("uploadError",err,file,list);
              if(file.status=="fail"){
                  let files=this.dingpan.upload.list;
                  for(let f of files){
                      if(f.uid==file.uid){
                          f.status="exception";
                          f.result="上传失败";
                          f.percent=1;
                          break;
                      }
                  }
              }
              this.test().uploadError();
          },
          uploadProgress(event,file,list){
              this.console.log("uploadProgress",event,file,list);
              let files=this.dingpan.upload.list;
              for(let f of files){
                  if(f.uid==file.uid){
                      f.percent=file.percentage*1;
                      break;
                  }
              }
          },
          beforeUpload(file){
              this.console.log("beforeUpload",file);
              this.dingpan.upload.params.fileName=file.name;
              let paths=this.dingpan.path.slice(1);
              let path=[];
              for(let p of paths){
                 path.push(p.name);
              }
              let progress={uid:file.uid,name:file.name,path:"/"+path.join("/"),percent:0,result:"准备上传"};
              this.dingpan.upload.list.push(progress);
          },
          test(){
              let dingpan=this.dingpan;
              let infoFormat=this.infoFormat;
              let log=this.console.log;
              let paths=dingpan.path;
              let path=paths[paths.length-1];
              let methods={
                  string(obj){
                      return JSON.stringify(obj);
                  },
                  uploadSuccess(file){
                      let fileName=file.name;
                      let arr=fileName.split(".");
                      let obj={
                          id: "1",
                          spaceId: "001",
                          parentId: "0",
                          name:file.name,
                          type:"FILE",
                          extension:arr[arr.length-1],
                          icon:"ding-file",
                          size:file.size,
                      };
                      infoFormat(obj);
                      if(!dingpan.test['file'+path.id]){
                          dingpan.test['file'+path.id]=[];
                      }
                      dingpan.test['file'+path.id].push(obj);
                      dingpan.list=dingpan.test['file'+path.id];
                  },
                  uploadError(){
                  },
                  delFile(n){
                      if(n!=-1){
                          dingpan.test['file'+path.id].splice(n,1);
                      }else{
                          let selection=dingpan.selection;
                          let list=dingpan.list;
                          if(selection.length==list.length){
                              dingpan.test['file'+path.id]=[];
                          }else{
                              let arr=[];
                              for(let file of list){
                                  file.bl=true;
                                  for(let select of selection){
                                      if(file.id==select.id){
                                          file.bl=false;
                                          break;
                                      }
                                  }
                                  if(file.bl){
                                     arr.push({...file});
                                  }
                              }
                              dingpan.test['file'+path.id]=arr;
                          }
                      }
                      dingpan.list=dingpan.test['file'+path.id];
                  },
                  mkdir(name){
                      dingpan.test.id++;
                      let id=dingpan.test.id+"";
                      let file={id:id,parentId:path.id,name:name,dsize:"-",type:"FOLDER",dtype:"文件夹",icon:"ding-folder",};
                      if(!dingpan.test['file'+path.id]){
                          dingpan.test['file'+path.id]=[];
                      }
                      dingpan.test['file'+path.id].unshift(file);
                      let list=dingpan.test['file'+path.id];
                      for(let file of list){
                          infoFormat(file);
                      }
                      dingpan.list=list;
                      log("mkdir",name,dingpan.list);
                  },
                  rename(name){
                      dingpan.selection[0].name=name;
                      dingpan.selection[0].modifiedTime=fus.dateFormat();
                  },
                  listFile(file){
                      dingpan.loading=true;
                      if(file.type=="FOLDER"){
                          let id=file.id;
                          let list=dingpan.test['file'+id]||[];
                          for(let item of list){
                              infoFormat(item);
                          }
                          dingpan.list=list;
                          log("test.listFile.list",this.string(list));
                      }
                      dingpan.loading=false;
                  },
                  initFiles(){
                      let list=dingpan.list;
                      for(let item of list){
                          infoFormat(item);
                      }
                      dingpan.loading=false;
                  },
              };

              return methods;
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
          /**
           * 网络请求
           */
          getAxios(path, params, fun) {
              this.fullscreenLoading = true;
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
              });
          },
      },
  };
</script>
<style >
    .ding-main{
        width: 98%;
        margin: auto;
        padding: 5px;
    }
    .ding-btns{
        padding:5px 0;
    }
    .ding-current{
        font-weight: bold;
    }
    .ding-icon{
        background-position: left center;
        background-repeat: no-repeat;
        background-size: contain;
        padding-left:2em;
    }
    .ding-folder{
        background-image: url("../../public/static/img/folder.png");
    }
    .ding-file{
        background-image: url("../../public/static/img/file.png");
    }
    .ding-success{
        color: #00bc68;
    }
    .ding-exception{
        color: #f11b21;
    }
</style>
