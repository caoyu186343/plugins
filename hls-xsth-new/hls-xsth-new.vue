<template>
  <div>
    <el-form label-position="right" label-width="100px" :model="form">
      <el-form-item label="退回原因">
        <el-input type="textarea" rows="2" v-model="form.thyy" />
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="onSubmit" size="small">保存</el-button>
      </el-form-item>
    </el-form>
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
  export default {
    name: "hls-xsth-new",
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
        form: {
        thyy: ''
      },
        fullscreenLoading: false,
        componentInfo: {
          component: "hls-xsth-new",
          // 按钮
          compName: "线索退回(视图按钮)",
          icon: "#icon-anniu",
          sort: 1,
          compDesc: "线索退回弹出框",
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
          username: "",
          password: "",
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
        isshow:true,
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
        orderTableData: [],
        hkjhbgTableData:[],
        hkjhTableData: [],
        hktjTableData: [],
        xmztTableData: [],
        hkjhbgTableData1:[],
        hkjhbgTableData2:[],
        hkjhTableData2: []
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
    },
    destroyed() {
      let myDestroyed = eval("(false || " + this.eleEventObj.myDestroyed + ")");
      myDestroyed(this);
    },
    computed: {
    },
    methods: {
      onSubmit() {
        if (this.form.thyy=='') {
          this.$message({
            message: '退回原因不可为空',
            type: 'success'
          });
          return;
        } else {
          let xsId = localStorage.getItem('xsxxids');
          //let xsId = 'c2220256EFA7A78DMNcG';
          console.log("====="+xsId);
          var pps = {};
          pps.className = 'OpportunityUtils';
          pps.methodName = "th";
          pps.params = [
            {
              argType: "java.lang.String",
              argValue: JSON.stringify(xsId.split(","))
            },
            {
              argType: "java.lang.String",
              argValue: this.form.thyy
            }
          ];
          axios
              .postLight(window.$CCDK.CCConfig.getBaseUrl()+"/api/openCall/common", pps)
              .then((res) => {
                console.log("----"+JSON.stringify(res));
                if(res.data.status === 'true') {
                  this.$message({
                    message: res.data.message,
                    type: 'success'
                  });
                  setTimeout(function() {
                    location.reload();
                  }, 500);
                } else {
                  this.$message({
                    message: res.data.message,
                    type: 'error'
                  });
                }
              }).catch((err) => {
                alert(err)
              });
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
  .div-col-row-border{
    border-bottom: 1px solid #EBEEF5;
    height: calc(5vh + 8px);
    line-height: calc(5vh + 8px);
    width: 100%;
    padding: 0 10px;
  }
  .div-col-row-border:first-child{
    height: 5vh;
    line-height: 5vh;
  }
  .div-col-row-border:last-child{
    border-bottom: 0;
    height: 5vh;
  }
  .col-nopadding .cell{
    padding: 0;
  }
    /* 蓝色主题选中状态 */
      .readonly-checkbox .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner{
        background-color: #409eff
      }
      .readonly-checkbox .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after{ 
        border-color: white 
        }
  </style>
  