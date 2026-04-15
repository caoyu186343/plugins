import {fengerUtils as fus} from "./fengerUtils";

fus.cclog.record=true;
let logInfo=fus.cclog.info();
let f={
    username:"",
    password:"",
    className:"CCServiceUtils",
    hostname:"",
    serviceUrl:"",
    token:"",
    binding:"",
    request:new XMLHttpRequest(),
    showReqLog:false,
    ajaxRequest:function(option){
        logInfo.create("ajax请求");
        let method=option.method||"GET";
        let data=option.data||null;
        let async=option.async||false;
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
        let request=this.request;
        request.open(method,url,async);
        if(contentType=="json"){
            headers['Content-Type']="application/json; charset=utf-8";
            params=JSON.stringify(data);
        }
        for(let key in headers){
            request.setRequestHeader(key,headers[key]);
        }
        request.send(params);
        let resp=option.responseType||"JSON";
        logInfo.log(`method:${method}`);
        logInfo.log(`url:${url}`);
        logInfo.log(`headers:${JSON.stringify(headers)}`);
        logInfo.log(`params:${params}`);
        logInfo.log(`responseType:${resp}`);
        logInfo.result("请求成功");
        //logInfo.save();
        if(async){
            return new Promise((ok,error)=>{
                request.onreadystatechange=()=>{
                    if(request.readyState==4&&(request.status==200||request.status==0)){
                        let res=request.responseText;
                        if(resp=="JSON"){
                            res=JSON.parse(request.responseText);
                        }else if(resp=="FILE"){
                            res=request;
                        }
                        ok(res);
                    }
                };
                request.onerror=()=>{
                    error(arguments[1]);
                };
            });
        }else{
            if(resp=="JSON"){
                return JSON.parse(request.responseText);
            }else if(resp=="FILE"){
                return request;
            }
            return request.responseText;
        }
    },
    test:function(){
        let userName=f.username;
        let password=f.password;
        let hostname="";
        let binding="";
        let getHostname=()=>{
            let result=f.ajaxRequest({url: "https://site.cloudcc.com/api/appURL/get?username=" + userName});
            if(result.flag=="SUCCESS"){
                hostname=new URL(result.result).hostname;
            }
        };
        let getBinding=()=>{
            let result=f.ajaxRequest({
                url: `https://${hostname}/distributor.action`,
                method:"POST",
                data:{serviceName:"clogin",userName,password},
            });
            if(result.result){
                binding=result.binding;
                f.token=result.token;
                f.hostname=result.gatewayAddress;
            }
        };
        let validate=()=>{
            let result=f.ajaxRequest({
                url: `https://${hostname}/distributor.action`,
                method:"POST",
                data:{serviceName:"isValidWithBinding",binding},
            });
            if(result.result){
                if(!result.data.isValid){
                    getBinding();
                }
            }
            setTimeout(validate,30*60*1000);
        };
        getHostname();
        if(hostname){
            f.serviceUrl=hostname;
            getBinding();
            if(binding){
                f.binding=binding;
                validate();
            }
        }
        console.log("从ccservice获取域名和token",this.hostname,this.token);
    },
    init:function(login){
        try{
            this.hostname=window.$CCDK.CCConfig.getSvc()['ccex-apitsf'];
            this.token=window.$CCDK.CCToken.getToken();
            console.log("从$CCDK获取域名和token",this.hostname,this.token);
            if(login){
                this.test();
            }
        }catch(e){
            this.test(e);
        }
    },
    open:function(className,methodName,params,async=false){
        let headers={accessToken:this.token};
        let data = {className,methodName,params};
        if(this.isLocal()){
            console.warn("openCall",data);
        }
        let url=this.hostname+"/api/openCall/common";
        let option={method:"POST",url,data,search:false,contentType:"json",headers,async};
        return this.ajaxRequest(option);
    },
    service:function(methodName,params){
        return this.open(this.className,methodName,params);
    },
    isLocal:function () {
        return location.hostname=="localhost"||location.hostname.indexOf("192.168.")>-1;
    }
};

let openLog=[];

let fccopen={
    test:false,
    result:{result:true,data:{msg:"",flag:true,data:[]}},
    console:console,
    beginTest:function(){
        if(f.isLocal()){
            this.test=true;
        }
        if(this.test){
            this.console.warn("开始模拟测试...不会对任何数据进行增删改操作...");
        }
    },
    testFaild:function(){
        this.result={result:false,returnInfo:"模拟操作失败",data:{msg:"模板操作失败",flag:false,data:[]}};
    },
    testSuccess:function(){
        this.result={result:true,returnInfo:"模拟操作成功",data:{msg:"模拟操作成功",flag:true,data:[]}};
    },
    endTest:function(){
        if(this.test){
            this.console.warn("结束模拟测试...");
            this.test=false;
        }
    },
    init:function(){
        return {
            username(username){
                if(!username){
                    throw "请传入管理员账号：username";
                }
                f.username=username;
                return {
                    password(password){
                        if(!password){
                            throw "请传入管理员账号：password";
                        }
                        f.password=password;
                        return {
                            className(className){
                                if(className){
                                    f.className=className;
                                }
                                return {
                                    init(login){
                                        f.init(login);
                                    },
                                };
                            },
                            init(login){
                                f.init(login);
                            },
                        };
                    },
                };
            },
        };
    },
    getOpenParams:function(){
        return {hostname:f.hostname,token:f.token};
    },
    getUploadParams:function(){
        return {
            action:f.hostname+"/api/file/upload",
            headers:{
                Accesstoken:f.token
            }
        };
    },
    getService(){
        return {url:f.serviceUrl,binding:f.binding};
    },
    downloadFile:function (fileId) {
        top.location.href=this.getDownloadUrl(fileId);
    },
    getDownloadUrl:function (fileId,cc) {
        if(cc){
            return `${f.hostname}/api/file/downloadFile?id=${fileId}`;
        }else{
            if(f.serviceUrl==""){
                f.test();
            }
            let url=`https://${f.serviceUrl}/distributor.action?serviceName=downloadFile&fileId=${fileId}&binding=${f.binding}`;
            return url;
        }
    },
    message:"暂无信息",
    msg:function(msg){
        if(typeof(msg)=="function"){
            msg(this.message);
        }else{
            throw "msg参数必须是函数";
        }
    },
    dataList:[],
    getOne:function(){
        if(this.dataList.length>0){
            return this.dataList[0];
        }
        return null;
    },
    getList:function(){
        return this.dataList;
    },
    open2:{
        service(methodName,params){
            let test=fccopen.test;
            if(test&&f.isLocal()){
                let result={result:true,data:[]};
                if(methodName=="insert"){
                    let insert=params.argValue;
                    let list=insert.list;
                    let ids=[];
                    for(let i=0;i<list.length;i++){
                        if(insert.trigger){
                            ids.push({id:i});
                        }else{
                            ids.push(i);
                        }
                    }
                    if(insert.trigger){
                        result.data=ids;
                    }else{
                        result.data={ids:ids};
                    }
                }
                fccopen.console.warn("模拟测试：",JSON.stringify({methodName,params,result}));
                return result;
            }
            let result=f.service(methodName,params);
            openLog.push(JSON.stringify({methodName,params,result}));
            return result;
        },
        log(){
            return fccopen.open().log();
        },
        query:{
            data:{},
            disUpdate:true,
            reset(){
                this.data={};
            },
            sql(sql){
                let that=this;
                let lower=sql.trim().toLowerCase();
                if(!lower.startsWith("select")&&that.disUpdate){
                    throw `sql：${sql}，不是查询语句，非查询操作请使用增删改方法执行`;
                }
                return {
                    table(table){
                        return {
                            key(key){
                                if(!key){
                                    throw "key必须有";
                                }
                                that.data[key]={sql,table};
                                return {
                                    reset(){
                                        that.data={};
                                        that.data[key]={sql,table};
                                    },
                                };
                            },
                        };
                    },
                };
            },
            error:null,
            result:{},
            flag:false,
            execute(){
                let argType="java.util.Map";
                let argValue=this.data;
                let params=[{argType,argValue}];
                let res=fccopen.open2.service("queryData",params);
                this.flag=res.result;
                if(res.result){
                    this.result=res.data;
                }else{
                    this.error=res.returnInfo;
                }
            },
        },
        insert:{
            table:"",
            trigger:false,
            list:[],
            flag:false,
            result:null,
            error:null,
            clear(){
                this.table="";
                this.trigger=false;
                this.list=[];
            },
            execute(){
                let table=this.table;
                if(!table){
                    throw "请使用.insert.table设置表名";
                }
                let list=this.list;
                if(!list){
                    throw "请使用.insert.list设置要新增的数据";
                }
                if(!Array.isArray(list)){
                    throw ".insert.list必须为数组";
                }
                let argType="java.util.Map";
                let argValue={table,trigger:this.trigger,list};
                let params=[{argType,argValue}];
                let res=fccopen.open2.service("insertData",params);
                this.flag=res.result;
                if(res.result){
                    this.result=res.data;
                }else{
                    this.error=res.returnInfo;
                }
                this.clear();
            },
        },
        update:{
            table:"",
            trigger:false,
            list:[],
            flag:false,
            result:null,
            error:null,
            clear(){
                this.table="";
                this.trigger=false;
                this.list=[];
            },
            execute(){
                let table=this.table;
                if(!table){
                    throw "请使用.update.table设置表名";
                }
                let list=this.list;
                if(!list){
                    throw "请使用.update.list设置要新增的数据";
                }
                if(!Array.isArray(list)){
                    throw ".update.list必须为数组";
                }
                let argType="java.util.Map";
                let argValue={table,trigger:this.trigger,list};
                let params=[{argType,argValue}];
                let res=fccopen.open2.service("updateData",params);
                this.flag=res.result;
                if(res.result){
                    this.result=res.data;
                }else{
                    this.error=res.returnInfo;
                }
                this.clear();
            },
        },
        delete:{
            table:"",
            list:[],
            flag:false,
            result:null,
            error:null,
            clear(){
                this.table="";
                this.list=[];
            },
            execute(){
                let table=this.table;
                if(!table){
                    throw "请使用.delete.table设置表名";
                }
                let list=this.list;
                if(!list){
                    throw "请使用.delete.list设置要新增的数据";
                }
                if(!Array.isArray(list)){
                    throw ".delete.list必须为数组";
                }
                let argType="java.util.Map";
                let argValue={table,list};
                let params=[{argType,argValue}];
                let res=fccopen.open2.service("deleteData",params);
                this.flag=res.result;
                if(res.result){
                    this.result=res.data;
                }else{
                    this.error=res.returnInfo;
                }
                this.clear();
            },
        }
    },
    open:function(){
        let that=this;
        let log=openLog;
        let query=function (objectApiName,sql,methodName) {
            let params=[
                {"argType": "java.lang.String","argValue": objectApiName},
                {"argType": "java.lang.String","argValue": sql},
            ];
            if(f.isLocal()){
                that.console.log(methodName,sql);
            }
            let result=f.service(methodName,params);
            log.push(JSON.stringify({methodName,objectApiName,sql,result}));
            return result;
        };
        let edit=function (list,methodName) {
            let json=JSON.stringify(list);
            if(that.test&&f.isLocal()){
                let result=that.result;
                if(methodName=="insert"){
                    let ids=[];
                    for(let i=0;i<list.length;i++){
                        ids.push(i);
                    }
                    result.data.data={ids:ids};
                }
                that.console.warn("模拟测试：",methodName,json,JSON.stringify(result));
                return result;
            }
            if(f.isLocal()){
                that.console.log(methodName,json);
            }
            let params=[
                {"argType": "java.lang.String","argValue": json},
            ];
            let result=f.service(methodName,params);
            log.push(JSON.stringify({methodName,objectApiName:list[0].CCObjectAPI,list,result}));
            return result;
        };
        return {
            executeSql(sql){
                let res=query("mytable",sql,"cqlQuery");
                let data=res.data;
                that.message=res.returnInfo||data.msg;
                return res.result&&data.flag;
            },
            //查询
            select(columns="*"){
                return {
                    from(table,view=""){
                        if(view){
                            view="("+view+") as ";
                        }
                        return {
                            where(where){
                                let sql=`select ${columns} from ${view} ${table} where ${where}`;
                                return {
                                   one(){
                                       let res=query(table,sql,"cqlQuery");
                                       let data=res.data;
                                       that.message=res.returnInfo||data.msg;
                                       if(res.result&&data.flag){
                                           let list=data.data.list;
                                           that.dataList=list;
                                           if(list.length>0){
                                               return list[0];
                                           }
                                       }
                                       return null;
                                   },
                                   list(){
                                       let res=query(table,sql,"cqlQuery");
                                       let data=res.data;
                                       that.message=res.returnInfo||data.msg;
                                       if(res.result&&data.flag){
                                           let list=data.data.list;
                                           that.dataList=list;
                                           return list;
                                       }
                                       return [];
                                   },
                                    count(){
                                        sql=`select count(*) as total from ${view} ${table} where ${where}`;
                                        let res=query(table,sql,"cqlQuery");
                                        let data=res.data;
                                        that.message=res.returnInfo||data.msg;
                                        if(res.result&&data.flag){
                                            let list=data.data.list;
                                            that.dataList=list;
                                            return list[0].total;
                                        }
                                        return 0;
                                    },
                               };
                            },
                            id(id){
                                if(!id){
                                    throw "id参数必传";
                                }
                                let sql=`select ${columns} from ${table} where id='${id}'`;
                                let res=query(table,sql,"cqlQuery");
                                let data=res.data;
                                that.message=res.returnInfo||data.msg;
                                if(res.result&&data.flag){
                                    let list=data.data.list;
                                    that.dataList=list;
                                    if(list.length>0){
                                        return list[0];
                                    }
                                }
                                return null;
                            },
                            sql(sql){
                                let res=query(table,sql,"cqlQuery");
                                let data=res.data;
                                that.message=res.returnInfo||data.msg;
                                if(res.result&&data.flag){
                                    let list=data.data.list;
                                    that.dataList=list;
                                    return list;
                                }
                                return [];
                            },
                        };
                    },
                };
            },
            //修改
            update(table){
                return {
                    set(set){
                        return {
                            where(where){
                                return {
                                    execute(){
                                        let sql=`update ${table} set ${set} where ${where}`;
                                        let res=query(table,sql,"cqlQuery");
                                        that.message=res.returnInfo;
                                        return res.result&&res.data.flag;
                                    },
                                };
                            },
                            list(list){
                                return {
                                    execute(unTrigger){
                                        let method="update";
                                        if(unTrigger){
                                            method="updateLt";
                                        }
                                        for(let one of list){
                                            if(!one.CCObjectAPI){
                                                one.CCObjectAPI=table;
                                            }
                                        }
                                        let res=edit(list,method);
                                        that.message=res.returnInfo||res.data.msg;
                                        return res.result&&res.data.flag;
                                    },
                                };
                            },
                            one(one){
                                return {
                                    execute(unTrigger){
                                        let method="update";
                                        if(unTrigger){
                                            method="updateLt";
                                        }
                                        if(!one.CCObjectAPI){
                                            one.CCObjectAPI=table;
                                        }
                                        let res=edit([one],method);
                                        that.message=res.returnInfo;
                                        return res.result&&res.data.flag;
                                    },
                                };
                            }
                        };
                    },
                };
            },
            //新增
            insert(table){
                return {
                    value(one){
                        return {
                            execute(){
                                if(!one.CCObjectAPI){
                                    one.CCObjectAPI=table;
                                }
                                let res=edit([one],"insert");
                                that.message=res.returnInfo;
                                let flag=res.result&&res.data.flag;
                                if(flag){
                                    one.id=res.data.data.id;
                                }
                                return flag;
                            },
                        };
                    },
                    values(list){
                        return {
                            execute(){
                                for(let one of list){
                                    if(!one.CCObjectAPI){
                                        one.CCObjectAPI=table;
                                    }
                                }
                                let res=edit(list,"insert");
                                that.message=res.returnInfo||res.data.msg;
                                let flag=res.result&&res.data.flag;
                                if(flag){
                                    let ids=res.data.data.ids||[res.data.data.id];
                                    if(ids){
                                        if(ids.length>0){
                                            for(let i in list){
                                                list[i].id=ids[i];
                                            }
                                        }
                                    }
                                }
                                return flag;
                            },
                        };
                    },
                };
            },
            //删除
            delete(table){
                return {
                    ids(ids){
                        return {
                            execute(){
                                let list=[];
                                for(let id of ids){
                                    list.push({CCObjectAPI:table,id:id});
                                }
                                let res=edit(list,"delete");
                                that.message=res.returnInfo||res.data.msg;
                                return res.result&&res.data.flag;
                            },
                        };
                    },
                    where(where){
                        return {
                            execute(){
                                let sql=`select id from ${table} where ${where}`;
                                let res=query(table,sql);
                                that.message=res.returnInfo;
                                if(res.result){
                                    res=edit(res.data,"delete");
                                    return res.result&&res.data.flag;
                                }
                                return false;
                            },
                        };
                    },
                };
            },
            //提交审批
            approval(){
                return {
                    recordId(recordId){
                        if(!recordId){
                            throw "recordId参数必传";
                        }
                        return {
                            fprId(fprId=""){
                                return {
                                    submit(){
                                        let params=[
                                            {"argType": "java.lang.String","argValue": recordId},
                                            {"argType": "java.lang.String","argValue": fprId},
                                        ];
                                        let methodName="submitForApproval";
                                        let json=JSON.stringify(params);
                                        if(that.test&&f.isLocal()){
                                            let result=that.result;
                                            that.console.warn("模拟测试：",methodName,json,JSON.stringify(result));
                                            return result;
                                        }
                                        if(f.isLocal()){
                                            that.console.log(methodName,json);
                                        }
                                        let res=f.service(methodName,params);
                                        log.push(JSON.stringify({methodName,recordId,fprId,res}));
                                        that.message=res.returnInfo;
                                        if(res.result){
                                            if(res.data=="SUCCESS"){
                                                return true;
                                            }
                                        }
                                        let err={
                                            "Manual":"指定的下一个审批人为空",
                                            "001":"此记录不满足任何有效批准过程的项目条件或初始提交。请与您的系统管理员联系以获得帮助",
                                            "002":"此记录已经在审批流中，无法再次提交",
                                            "003":"此提交需要相关用户字段确定的下一个审批人,此值为空。详情，请与您的管理员联系",
                                            "0031":"此提交需要用户的经理审批,此值为空。详情，请与您的管理员联系",
                                            "004":"此提交需要相关用户字段确定的下一个审批人,此值为空。详情，请与您的管理员联系",
                                            "0041":"此提交需要用户的经理审批,此值为空。详情，请与您的管理员联系",
                                            "005":"此记录不满足任何有效批准过程的项目条件或初始提交。请与您的系统管理员联系以获得帮助",
                                            "relatedRecords":"您只可以删除与其没有数据记录关联的批准过程",
                                        };
                                        that.message=err[res.data];
                                        return false;
                                    },
                                };
                            },
                        };
                    },
                };
            },
            //保存日志
            log(){
                let info=fus.cclog.info();
                return {
                    vue(com){
                        let steps=[];
                        let step={
                            step(str){
                                steps.push(str);
                                return step;
                            },
                            id(id){
                                return {
                                    create(){
                                        info.create(com);
                                        info.log(com+":"+steps.join("-"));
                                        let basePath=f.hostname;
                                        let urls=basePath.split(".");
                                        urls[1]="lightning";
                                        let url=`${urls.join(".")}/#/commonObjects/detail/${id}/DETAIL`;
                                        info.log(url);
                                    },
                                };
                            },
                        };
                        return step;
                    },
                    save(){
                        for(let log of openLog){
                            info.log(log);
                        }
                        info.save(true);
                    },
                };
            },

        };
    },
    callJava:function () {
        let data={className:"",methodName:"",params:[]};
        let that=this;
        let param={
            string(...vals){
                for(let val of vals){
                    data.params.push({"argType": "java.lang.String","argValue": val});
                }
                fccopen.console.log(data);
                return param;
            },
            int(...vals){
                for(let val of vals){
                    data.params.push({"argType": "java.lang.Integer","argValue": val});
                }
                fccopen.console.log(data);
                return param;
            },
            other(type,...vals){
                for(let val of vals){
                    data.params.push({"argType": type,"argValue": val});
                }
                fccopen.console.log(data);
                return param;
            },
            map(obj){
                data.params.push({"argType": "java.util.Map","argValue": obj});
                return {
                    send(){
                        if(that.test&&f.isLocal()) {
                            return that.result;
                        }
                        return f.open(data.className,data.methodName,data.params);
                    },
                };
            },
            send(async=false){
                return f.open(data.className,data.methodName,data.params,async);
            },
        };
        return {
            class(className){
                data.className=className;
                return {
                    method(methodName){
                        data.methodName=methodName;
                        return {
                            params() {
                                data.params=[];
                                return param;
                            },
                        };
                    },
                };
            },
        };
    },
    showReqLog(flag){
        f.showReqLog=flag||false;
    }
};

window.fengerOpen=fccopen;

export {fccopen};