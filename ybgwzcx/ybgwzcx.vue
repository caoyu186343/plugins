<template>
  <div class="xmwl">
    <el-row :gutter="10" style="margin-bottom: 10px;">
      <el-col :span="12">
        <table class="noborder" cellpadding="0" cellspacing="0">
          <tr>
            <template v-for="(item,index) in myData.keyword">
              <td :key="'label'+index">{{item.label}}</td>
              <td :key="'value'+index">
                <el-input v-model="item.value"
                          :size="myData.size.input"
                          clearable
                          @clear="doQuery"
                >
                </el-input>
              </td>
            </template>
            <td>
              <el-button :size="myData.size.button" @click="doQuery">搜索</el-button>
            </td>
          </tr>
        </table>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="24">
        <el-table
                :data="xmwlList"
                style="width: 100%"
                height="60vh"
                :size="myData.size.table"
                stripe
                border
        >
          <el-table-column
                  v-for="header in myData.xmwl.header"
                  :key="header.field"
                  :prop="header.field"
                  :label="header.label"
                  :width="header.width"
          >
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>
  </div>
</template>


<script>
import {fccservice as fcs} from "../../utils/fccservice"

export default {
  name: "ybgwzcx",
  components: {},
  data() {
    return {
      showLog: false,
      xmwlList:[],
      myData:{
        size:{
          input:"small",
          table:"small",
          button:"small"
        },
        keyword:[
          {
            field:"pzgl.wlbh",
            label:"物料编码",
            value:""
          },
          {
            field:"pzgl.name",
            label:"物料名称",
            value:""
          }
        ],
        xmwl:{
          header:[
            { field:"ylbh", label:"预留编号" },
            { field:"wlbh", label:"物料编码" },
            { field:"sjbm", label:"实际编码" },
            { field:"wlmc", label:"物料名称" },
            { field:"bgsl", label:"变量数量" },
            { field:"bghsl", label:"变更后数量" }
          ]
        }
      },
      fullscreenLoading: false
    }
  },
  mounted() {
    this.doQuery();
  },
  methods: {
    doQuery(){
      let where = "1=1";
      let keyword=this.myData.keyword;
      for(let item of keyword){
        if(item.value!=""){
          where+=` and ${item.field} like '%${item.value}%'`;
        }
      }
      let sql=`select concat(rsnum,'/',rspos) as ylbh,pzgl.wlbh,pzgl.sjbm,pzgl.name wlmc,xmwl.bgsl,xmwl.bghsl from pzgl left join xmxx on pzgl.id = xmwl.pzgl left join bgcx on bgcx.id=xmwl.bgcx where bgdzt='bgdzt' and ${where} `;
      this.xmwlList=fcs.cqlQuery("xmwl",sql);
    }
  }
}
</script>
<style scoped>
.xmwl {
  height: 100%;
  width: 100%;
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
</style>