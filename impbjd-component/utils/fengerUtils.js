import XLSX from "xlsx";
import * as ExcelJs from "exceljs";
import { saveAs } from "file-saver"

function ajaxRequest(option){
    let method=option.method||"GET";
    let data=option.data||null;
    let url=option.url;
    if(!url){
        throw "请传入请求地址：url";
    }
    let search=option.search;
    if(typeof(search)=="undefined"){
        search=true;
    }
    let contentType=option.contentType||"";
    let headers=option.headers||{};
    let params=data;
    if(data){
        if(typeof(data)=="object"){
            params="";
            for(let o in data){
                if(params!=""){
                    params+="&";
                }
                params+=`${o}=${encodeURIComponent(data[o])}`;
            }
        }
    }
    if(params&&search){
        if(url.indexOf("?")>-1){
            url+="&";
        }else{
            url+="?";
        }
        url+=params;
    }
    let request=new XMLHttpRequest();
    request.open(method,url,false);
    if(contentType=="json"){
        headers['Content-Type']="application/json; charset=utf-8";
        params=JSON.stringify(data);
    }
    for(let key in headers){
        request.setRequestHeader(key,headers[key]);
    }
    request.send(params)
    return JSON.parse(request.responseText);
}

let fengerUtils={
    post:function(url){
        return {
            header(headers){
                return {
                    json(contentType){
                        return {
                            data(data){
                                return {
                                    search(search){
                                        return {
                                            send(){
                                                return ajaxRequest({method:"POST",url,headers,contentType,data,search});
                                            },
                                        };
                                    },
                                };
                            },
                        };
                    },
                };
            },
        };
    },
    get:function(url){
        return {
            header(headers){
                return {
                    data(data){
                        return {
                            send(){
                                return ajaxRequest({method:"GET",url,headers,data,search:true});
                            },
                        };
                    },
                };
            },
        };
    },
    getDetailId:function(){
        // 第三种方式：土办法
        let href=top.location.href;
        let a=href.indexOf("detail");
        let ids=href.substring(a+7);
        let b=ids.indexOf("/");
        let id=ids.substring(0,b);
        if(id){
            console.warn("url.getDetailId",typeof(id),id);
            return id;
        }
        // 第一种方式：通过localStorage获取（废弃）
        let detailRecordId=localStorage.getItem("detailRecordId");
        if(detailRecordId&&detailRecordId!='undefined'){
            console.warn("localStorage.getDetailId",typeof(detailRecordId),detailRecordId);
            return detailRecordId;
        }
        // 第二种方式：通过$CCDK获取
        try {
            detailRecordId = window.$CCDK.CCObject.getObjectDetailId();
        } catch(e) {
            console.log(e);
        }
        if(detailRecordId&&detailRecordId!='undefined'){
            console.warn("$CCDK.CCObject.getObjectDetailId",typeof(detailRecordId),detailRecordId);
            return detailRecordId;
        }
        return "";
    },
    getUserId:function(){
        let userId="";
        try {
            userId=window.$CCDK.CCUser.getUserInfo().userId;
            // console.warn("$CCDK.CCUser.getUserInfo()",window.$CCDK.CCUser.getUserInfo());
        } catch (e) {
            let userInfo=localStorage.getItem("userInformation");
            console.warn("localStorage.userInformation",e,userInfo);
            if(userInfo){
                userId=JSON.parse(userInfo).data.userId;
            }
        }
        return userId;
    },
    getUser:function(){
        let userInfo={};
        try {
            userInfo=window.$CCDK.CCUser.getUserInfo();
            console.warn("$CCDK.CCUser.getUserInfo()",window.$CCDK.CCUser.getUserInfo());
        } catch (e) {
            let info=localStorage.getItem("userInformation");
            console.warn("localStorage.userInformation",e,info);
            if(info){
                userInfo=JSON.parse(info).data;
            }
        }
        return userInfo;
    },
    /**
     *
     * @param src 源对象。
     * @param option {fields:["name@xm"],filters:["id"]}：
     * fields是要复制的属性名，不加@生成的对象与源对象属性名一致，加@后面跟目标属性名；
     * filters要过滤的属性。
     */
    copyObject:function(src,target,option){
        if(!src){
            throw "参数1为被复制的源对象，必传";
        }
        if(!target){
            throw "参数2为目标对象，必传";
        }
        if(!option){
            throw "参数3为配置参数，必传";
        }
        if(typeof(src)!="object"){
            throw "参数1不是对象";
        }
        if(typeof(target)!="object"){
            throw "参数2不是对象";
        }
        if(typeof(option)!="object"){
            throw "参数3不是对象";
        }
        if(!option.fields){
            throw "参数3必须包含fields属性且为字符串数组";
        }
        if(!Array.isArray(option.fields)){
            throw "参数3必须的fields属性必须为字符串数组";
        }
        option=option||{fields:null,filters:null};
        let fields=option.fields;
        let test=()=>{};
        let copied=option.copied||test;
        console.log("copied",copied);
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
                target[farr[1]]=src[farr[0]];
            }
        }
        copied(target,src);
    },
    date:function(dateStr=""){
        let d=this;
        return {
            format(format="yyyy-MM-dd HH:mm:ss"){
                return d.dateFormat(format,dateStr);
            },
        };
    },
    dateFormat:function(format="yyyy-MM-dd HH:mm:ss",dateStr=""){
        let obj={};
        let date=new Date();
        if(dateStr!=""){
            try {
                date = new Date(dateStr);
            } catch (e) {
                e;
            }
            if((dateStr+"").indexOf("CST")>-1){
                date.setHours(date.getHours()+10);
                date.setDate(date.getDate()-1);
            }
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
    getParameters:function (url) {
        let obj={};
        url=url||location.href;
        let urls=url.split("?");
        if(urls.length>1){
            let search=urls[1];
            let params=search.split("&");
            for(let param of params){
                let arr=param.split("=");
                let field=arr[0];
                let value=arr[1];
                if(obj[field]){
                    if(obj[field] instanceof Array){
                        obj[field].push(value);
                    }else{
                        let val=obj[field];
                        obj[field]=[val,value];
                    }
                }else{
                    obj[field]=value;
                }
            }
        }
        return obj;
    },
    closeDialog:function(title){
        try{
            document.querySelector(`[aria-label="${title}"] [aria-label="Close"]`).click();
        }catch(e){
            console.error(e,"窗口标题",title);
        }
    },
    refreshList(){
        try {
            document.querySelector("#box-main_top > div > div > div > dl.checkedClass").click();
        } catch (e) {
            console.error(e);
            if(this.isLocal()){
                if(confirm("确定刷新页面？")){
                    window.location.reload();
                }
            }else{
                window.location.reload();
            }
        }
    },
    hideClose:function(title){
        try{
            let com=document.querySelector(`[aria-label="${title}"]`);
            com.querySelector('button[aria-label="Close"]').style.display="none";
        }catch(e){
            typeof(e);
        }
    },
    notEmpty:function(val){
        let test=()=>{};
        if(val){
            let type=typeof(val);
            if(type=='object'){
                if(val instanceof Array){
                    return val.length>0;
                }else{
                    let b=false;
                    for(let f in val){
                        test(f);
                        if(val[f]){
                            b=true;
                        }
                    }
                    return b;
                }
            }else if(type=="string"){
                return val.length>0;
            }
            return true;
        }
        return false;
    },
    toEmpty:function (val,def="") {
        if(val==0){
            return val;
        }
        if(!val){
            if(def!=undefined){
                return def;
            }
            return "";
        }
        return val;
    },
    excel:function(name){
        let e=this;
        return {
            headers(headers){
                if(!Array.isArray(headers)){
                    throw "headers必须是数组";
                }
                return {
                    data(list){
                        if(!Array.isArray(list)){
                            throw "data必须是数组";
                        }
                        return {
                            exp(type=0){
                                let rows='<tr>';
                                for(let header of headers){
                                   rows+=`<td>${header.label}</td>`;
                                }
                                rows+='</tr>';
                                for(let item of list){
                                    let cells='';
                                    for(let header of headers){
                                        cells+=`<td>${item[header.field]}</td>`;
                                    }
                                    rows+=`<tr>${cells}</tr>`;
                                }
                                let table=`<table>${rows}</table>`;
                                e.exportExcel({table:table,sheetName:name,type});
                            },
                            xlsx(){
                                return {
                                    exp(){
                                        let data=[...list];
                                        if(headers){
                                            data=[];
                                            for(let item of list){
                                                let obj={};
                                                for(let header of headers){
                                                    obj[header.label]=item[header.field];
                                                }
                                                data.push(obj);
                                            }
                                        }
                                        let book = XLSX.utils.book_new();
                                        let sheet1 = XLSX.utils.json_to_sheet(data);
                                        XLSX.utils.book_append_sheet(book, sheet1,name);
                                        XLSX.writeFile(book, name+".xlsx");
                                    },
                                };
                            },
                            validate(){
                                let test=()=>{return "";};
                                for(let item of list){
                                    item.error={};
                                    for(let header of headers){
                                        let field=header.field;
                                        let value=item[field];
                                        let validate=header.validate||test;
                                        let error=validate(value,item);
                                        item.error[field]=error;
                                    }
                                }
                                return {
                                    warn(warn){
                                        warn=warn||console.warn;
                                        let errors=[];
                                        for(let r=0;r<list.length;r++){
                                            let item=list[r];
                                            let err=[];
                                            for(let header of headers) {
                                                let field = header.field;
                                                let msg=item.error[field];
                                                if(msg){
                                                    err.push(msg);
                                                }
                                            }
                                            if(err.length>0){
                                                errors.push(`第${r+1}行：${err.join("；")}`);
                                            }
                                        }
                                        return {
                                            one(){
                                                if(errors.length>0){
                                                    warn(errors[0]);
                                                    return false;
                                                }
                                                return true;
                                            },
                                            all(){
                                                if(errors.length>0){
                                                    warn(errors.join("；")+"。");
                                                    return false;
                                                }
                                                return true;
                                            },
                                        };
                                    },
                                    exp(type=0){
                                        let rows='<tr>';
                                        for(let header of headers){
                                            rows+=`<td>${header.label}</td>`;
                                        }
                                        rows+=`<td style="color:red;">数据错误描述</td>`;
                                        rows+='</tr>';
                                        for(let item of list){
                                            let cells='';
                                            let error=[];
                                            for(let header of headers){
                                                cells+=`<td>${item[header.field]}</td>`;
                                                let err=item.error[header.field];
                                                if(err){
                                                    error.push(err);
                                                }
                                            }
                                            cells+=`<td style="color:red;">${error.join("；")}</td>`;
                                            rows+=`<tr>${cells}</tr>`;
                                        }
                                        let table=`<table>${rows}</table>`;
                                        e.exportExcel({table:table,sheetName:name+"数据检查错误描述",type});
                                    },
                                };
                            },
                        };
                    },
                };
            },
            sheets(sheets){
                if(!Array.isArray(sheets)){
                    throw "sheets必须是数组";
                }
                for(let item of sheets){
                    if(!item.name){
                        throw "sheets数组元素必须包含name属性";
                    }
                    if(!item.data){
                        throw "sheets数组元素必须包含data属性";
                    }
                    if(!Array.isArray(item.data)){
                        throw "sheets数组元素data属性值必须为数组";
                    }
                }
                return {
                    exp(){
                        let book = XLSX.utils.book_new();
                        for(let item of sheets){
                            let sheet = XLSX.utils.json_to_sheet(item.data);
                            XLSX.utils.book_append_sheet(book, sheet,item.name);
                        }
                        XLSX.writeFile(book, name+".xlsx");
                    },
                    exp2(){


                    },
                };
            },
        };
    },
    excel2:{
        exp({fileName,sheets,warn}){
            if(!warn){
                warn=msg=>{
                    window.alert(msg);
                    throw msg;
                };
            }
            if(!fileName){
                warn("参数对象必须包含fileName，用于文件名");
            }
            if(!sheets){
                warn("参数对象必须包含sheets，用于excel工作簿");
            }
            if(!Array.isArray(sheets)){
                warn("sheets必须是数组");
            }
            if(sheets.length==0){
                warn("sheets数组不能为空");
            }
            for(let set of sheets){
                if(!set.name){
                    warn("sheets数组元素必须是对象，且含有name属性，用于excel工作簿名称");
                }
                if(!set.columns){
                    warn("sheets数组元素必须含有columns属性");
                }
                if(!Array.isArray(set.columns)){
                    warn("columns必须是数组");
                }
                if(set.columns.length==0){
                    warn("columns数组不能为空");
                }
                for(let col of set.columns){
                    if(!col.header){
                        warn("columns数组元素必须是对象，且含有header属性，用于设置表头");
                    }
                    if(!col.key){
                        warn("columns数组元素必须是对象，且含有key属性，对应excel数据的属性名");
                    }
                    if(!col.width){
                        console.warn("columns数组元素可以含有width属性，用于设置列宽");
                    }
                }
                if(!set.data){
                    console.warn("sheets数组元素可以含有data属性，用于excel的数据");
                }else{
                    if(!Array.isArray(set.data)){
                        warn("data必须是数组");
                    }
                    if(set.data.length==0){
                        warn("data数组不能为空");
                    }
                }
                if(!set.option){
                    console.warn("sheets数组元素可以含有option属性，用于设置单元格的下拉列表");
                }else{
                    if(typeof(set.option)!="object"){
                        warn("option必须为对象");
                    }
                    for(let f in set.option){
                        if(!set.option[f].values){
                            warn("option对象值必须为对象，且包含values属性，且为字符串数组");
                        }
                        if(!Array.isArray(set.option[f].values)){
                            warn("values必须是数组");
                        }
                    }
                }
            }
            let book=new ExcelJs.Workbook();
            let a="A".charCodeAt();
            for(let set of sheets){
                let sheet=book.addWorksheet(set.name);
                sheet.columns=set.columns;
                for(let i=0;i<set.columns.length;i++){
                    let item=set.columns[i];
                    if(set.option){
                        let option=set.option[item.key];
                        if(option){
                            option.cell=String.fromCharCode(a+i);
                        }
                    }
                }
                if(set.data){
                    for(let data of set.data){
                        sheet.addRow(data);
                    }
                }
                for(let r=2;r<=sheet.rowCount;r++){
                    if(set.option){
                        for(let f in set.option){
                            let option=set.option[f];
                            sheet.getCell(option.cell+r).dataValidation={
                                type: 'list',
                                allowBlank: true,
                                showErrorMessage: true,
                                formulae: [`"${option.values.join()}"`],
                            };
                        }
                    }
                }
            }
            book.xlsx.writeBuffer()
                .then(buffer=>{
                    let blob=new Blob([buffer],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
                    saveAs(blob,fileName+".xlsx");
                })
                .catch((e)=>{
                    warn(e);
                });
        },
        imp({file,event,warn}){
            if(!warn){
                warn=msg=>{
                    window.alert(msg);
                    throw msg;
                };
            }
            if(!file){
                warn("file参数必须传，用于文件读取");
            }
            if(!event){
                event={
                    progress({value,text}){
                        console.log(value,text);
                    },
                    read({name,columns,list}){
                        console.log(name,columns,list);
                    },
                    success(){
                        console.log("导入成功");
                    },
                    error(e){
                        console.error("导入失败",e);
                    },
                };
            }
            if(!event.progress){
                event.progress=({value,text})=>{
                    console.log("导入进度",value+"%",text);
                };
            }
            if(!event.read){
                event.read=({name,columns,list})=>{
                    console.log(name,columns,list);
                };
            }
            if(!event.success){
                event.success=()=>{
                    console.log("导入成功");
                };
            }
            if(!event.error){
                event.error=(e)=>{
                    console.error("导入失败",e);
                };
            }
            let book=new ExcelJs.Workbook();
            book.xlsx.load(file)
                .then(()=>{
                    event.progress({value:10,text:"准备读取数据..."});
                    let p=10;
                    book.eachSheet((sheet)=>{
                        let list=[];
                        let name=sheet.name;
                        sheet.eachRow((row)=>{
                            list.push(row.values);
                        });
                        p+=2;
                        event.progress({value:p,text:"正在读取工作表【"+name+"】的数据..."});
                        event.read({name,list});
                    });
                    event.progress({value:90,text:"数据读取完成..."});
                    event.success();
                })
                .catch((e)=>{
                    event.error(e);
                });
        },
    },
    exportExcel:function (option={table:"",sheetName:"模板",type:0}) {
        let table=option.table||"";
        let sheetName=option.sheetName||"模板";
        let type=option.type||0;
        let types={
            "0":"application/vnd.ms-excel",
            "1":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "xls":"application/vnd.ms-excel",
            "xlsx":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "XLS":"application/vnd.ms-excel",
            "XLSX":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        };
        let str1='<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>';
        let str2="</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->";
        let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
                    <head>${str1}${sheetName}${str2}<title>${sheetName}</title></head> 
                    <body>${table}</body>
                    </html>`;
        // 实例化一个Blob对象，其构造函数的第一个参数是包含文件内容的数组，第二个参数是包含文件类型属性的对象
        // 利用URL.createObjectURL()方法为a元素生成blob URL
        let url= URL.createObjectURL(new Blob([html], { type: types[type] }));
        let a=document.createElement("a");
        a.href=url;
        let extName=type;
        if(type==0){
            extName="xls";
        }else if(type==1){
            extName="xlsx";
        }
        a.download=sheetName+(new Date().getTime())+"."+extName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    },
    excelToJson:function(file){
        if(!file){
            throw "file文件必传";
        }
        let e2j=function (file,warn) {
            return new Promise(function (resolve,reject) {
                const reader = new FileReader()
                reader.onload = function (e) {
                    const data = e.target.result
                    try {
                        this.wb = XLSX.read(data, {
                            type: 'binary',
                            cellDates:true
                        });
                        const result = [];
                        this.wb.SheetNames.forEach((sheetName) => {
                            result.push({
                                sheetName: sheetName,
                                sheet: XLSX.utils.sheet_to_json(this.wb.Sheets[sheetName])
                            })
                        });
                        resolve({result,warn});
                    } catch (error) {
                        reject({error,warn});
                    }
                }
                reader.readAsBinaryString(file.raw);
            });
        };
        let fus=this;
        return {
            headers(headers){
                if(headers===undefined){
                    throw "headers必须传，用于表头验证和数据转换";
                }
                if(!Array.isArray(headers)){
                    throw "headers必须是数组";
                }
                if(headers.length==0){
                    throw "headers数组不可为空";
                }
                let fields={};
                for(let h of headers){
                    if(typeof(h)!="object"){
                        throw "headers数组的值必须为对象";
                    }
                    if(h.label===undefined){
                        throw "headers数组中的值必须有label属性";
                    }
                    if(h.field===undefined){
                        throw "headers数组中的值必须有field属性";
                    }
                    fields[h.label]=h.field;
                }
                return {
                    data(data){
                        if(data===undefined){
                            throw "data必须传，用来存储解析出来的数据和解析进度";
                        }
                        if(data.list===undefined){
                            throw "data必须包含list属性，用来存储解析出来的数据";
                        }
                        if(data.percent===undefined){
                            throw "data必须包含percent属性，用来设置解析进度";
                        }
                        if(data.percent.value===undefined){
                            throw "percent必须包含value属性，用来设置解析进度百分比";
                        }
                        if(data.percent.text===undefined){
                            throw "percent必须包含text属性，用来设置解析进度描述";
                        }
                        return {
                            execute(fns,warn){
                                fns=fns||[];
                                warn=warn||console.warn;
                                data.percent.value=1;
                                data.percent.text="开始解析数据...";
                                let transform=function (result) {
                                    console.log("transform.result",result);
                                    let res=result.result;
                                    let warn=result.warn;
                                    data.percent.value=30;
                                    data.percent.text="正在检查数据...";
                                    if (res && res.length > 0) {
                                        let items = res[0].sheet;
                                        console.log("transform.items", items);
                                        if(items.length>0){
                                            let headerCells = items[0];
                                            data.percent.value=40;
                                            data.percent.text="正在检查表头...";
                                            for (let header in headerCells) {
                                                console.log("transform.header", header);
                                                if(!fields[header]){
                                                    warn(`表头【${header}】与模板不一致`);
                                                    return false;
                                                }
                                            }
                                            data.percent.value=60;
                                            data.percent.text="开始转换数据...";
                                            let list=[];
                                            for(let r=0;r<items.length;r++){
                                                let item=items[r];
                                                let obj={};
                                                for(let title in fields){
                                                    obj[fields[title]]=fus.toEmpty(item[title]);
                                                }
                                                list.push(obj);
                                            }
                                            data.list=list;
                                            data.percent.value=90;
                                            data.percent.text="数据转换完成...";
                                        }else{
                                            warn("导入文件没有数据");
                                            return false;
                                        }
                                    }
                                    return true;
                                };
                                let exe=async function(){
                                    await e2j(file,warn).then(transform);
                                    if(data.percent.value==90){
                                        for(let fn of fns){
                                            fn();
                                        }
                                    }
                                }
                                exe();
                            },
                        };
                    },
                };
            },
        };
    },
    isLocal(){
        return location.hostname=="localhost"||location.hostname.indexOf("192.168.")>-1;
    },
    isWindows(){
        let devInfo=navigator.appVersion;
        return devInfo.indexOf("Windows")>-1;
    },
    errorReason(msg){
        return {
            right(right){
                return {
                    error(error){
                        console.warn(msg,"错误原因：",error,"正确条件：",right)
                    },
                };
            },
        };
    },
    dataItems:{
        cgzz:{
            label:"采购组织",
            options:["采购组织1","采购组织2","采购组织3"],
        },
        wlz:{
            label:"物料组",
            options:["物料组1","物料组2","物料组3"],
        },
        cbys:{
            label:"成本要素",
            options:["成本要素1","成本要素2","成本要素3"],
        }
    },
    o2s(obj){
        return JSON.stringify(obj);
    },
    cclog:{
        record:false,
        info(){
            let org={
                "0052023A7ADB1AEZkBN3":{
                    "orgId": "orgd4c60de7df9cb1f30",
                    "orgName": "1100",
                },
                "0052022C312B2C9XDI7v":{
                    "orgId": "org072ab18138062f5e4",
                    "orgName": "0001",
                },
            };
            let params={
                "userName": "dev@hollysys.com",
                "userId": "0052023A7ADB1AEZkBN3",
                "orgId": "orgd4c60de7df9cb1f30",
                "orgName": "1100",
                "serviceName": "未知组件名",
                "recordType": "dev",
                "logType": "front",
                "operateTime": new Date().getTime(),
                "operateTimeStr": "",
                "cccode": "hidden",
                "displayLevel": "2",
                "spendTime": 1,
                "requestUrl": "",
                "requestId": "",
                "requestIdProducer": "",
                "requestParameter": "",
                "infoMessage": "加载成功",
                "requestResult": "成功",
                "infoType": "info"
            };

            let logHost="https://cclog.apis.cloudcc.cn";
            try {
                logHost=window.$CCDK.CCConfig.getGw().LOG_URL;
                let user=window.$CCDK.CCUser.getUserInfo();
                params.orgId=user.orgId;
                params.orgName=user.orgName;
                params.userId=user.userId;
                params.userName=user.loginName;
            } catch (e) {
                e;
                logHost="https://cclog.apis.cloudcc.cn";
                if(localStorage.userInformation){
                    let user=JSON.parse(localStorage.userInformation).data;
                    let userId=user.userId;
                    params.userId=userId;
                    params.userName=user.loginname;
                    let orgg=org[userId]||{orgId:"",orgName:""};
                    params.orgId=orgg.orgId;
                    params.orgName=orgg.orgName;
                }
            }
            let logs=[];
            return {
                create(name="未知组件名"){
                    let time=new Date().getTime();
                    params.operateTime=time;
                    params.operateTimeStr=fengerUtils.date(time).format();
                    params.requestId="vue-"+Math.random().toString(36)+"-"+(new Date().getTime()).toString(36);
                    logs=[];
                    params.serviceName=name;
                },
                log(msg){
                    logs.push(msg);
                },
                data(data){
                    try {
                        logs.push("data: "+JSON.stringify(data));
                    } catch (e) {
                        logs.push("data: "+e);
                    }
                },
                result(res){
                   params.requestResult=res;
                },
                save(async=true){
                    params.infoMessage=logs.join("\n");
                    params.spendTime=new Date().getTime()-params.operateTime;
                    let req=new XMLHttpRequest();
                    req.open("POST",`${logHost}/systeminfolog`,async);
                    req.setRequestHeader("Content-Type","application/json;charset=UTF-8");
                    req.send(JSON.stringify(params));
                    return req.response;
                },
            };
        },
        error(){
            let logs=[];
            let baseURL=location.origin;
            let url=location.hash;
            let message="组件名称：未知组件名";
            let record=this.record;
            return {
                create(name="未知组件名"){
                    logs=[];
                    message="组件名称："+name;
                },
                log(msg){
                    logs.push(msg);
                },
                save(){
                    try {
                        let a={};
                        let b={config:{baseURL,url,data: logs.join("\n")},message};
                        if(record){
                            window.$CCDK.CCLog.reportErrorLog(a,b);
                        }
                    } catch (e) {
                        console.warn("当前环境不支持$CCDK",e);
                    }
                },
            };
        },

    },
    delayRun(arr){
        //连锁延迟执行
        let i=0;
        let run=()=>{
            let val=arr[i++];
            let type=typeof(val);
            if(type=="function"){
                val();
                run();
            }else{
                setTimeout(run,val);
            }
        };
        run();
    },
    deleteField(obj,...vals){
        if(!obj){
            throw "第1个参数请传对象";
        }
        if(typeof(obj)!="object"){
            throw "第1个参数请传对象";
        }
        if(!vals){
            throw "第2个参数必传";
        }
        for(let f in obj){
            for(let val of vals){
                if(typeof(val)=="function"){
                    if (val(obj[f], obj, f)) {
                        delete obj[f];
                    }
                }else{
                    if(obj[f]==val){
                        delete obj[f];
                    }
                }
            }
        }
    },

};

window.fengerUtils=fengerUtils;

export {fengerUtils};