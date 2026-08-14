sap.ui.define([], function () {
    "use strict";

    return {        
        enableSaveBySelection: function (bLoc, bProd, bCreate) {
            return bLoc && bProd && bCreate;
        },
        formatStyle: function (iValue) {
            if(iValue === ''){
                return " ";
            }
            else if(iValue === '0'){
                return '0';
            }
            else if(iValue === '100'){
                return '100'
            }
            
        },
        formatRemove: function (iValue) {
            if(iValue === undefined){
                return true;
            }
            else if(iValue === false){
                return false;
            }            
        },
        formatChange: function (iValue) {
            if(iValue === undefined){
                return true;
            }
            else if(iValue === false){
                return false;
            }            
        },
        formatScope: function (iValue) {
            if(iValue === "Public"){
                return sap.m.SharingMode.Public;
            }
            else if(iValue === "Private"){
                return sap.m.SharingMode.Private;
            }            
        },
        formatEnable: function (iValue) {
            if(iValue === undefined){
                return true;
            }
            else if(iValue === false){
                return false;
            }            
        },
        canUpdate: function (sProductId, sRefProdId, oLookup) {
            if (!oLookup) {
                return false;
            }

            var sKey = sProductId + "|" + sRefProdId;

            if (oLookup[sKey]) {
                return oLookup[sKey].UPDATE === true;
            }

            for (var key in oLookup) {
                if (key.endsWith("|" + sRefProdId)) {
                    return oLookup[key].UPDATE === true;
                }
            }

            return false;
        },

        canDelete: function (sProductId, sRefProdId, oLookup) {
            if (!oLookup) {
                return false;
            }

            var sKey = sProductId + "|" + sRefProdId;

            if (oLookup[sKey]) {
                return oLookup[sKey].DELETE === true;
            }

            for (var key in oLookup) {
                if (key.endsWith("|" + sRefProdId)) {
                    return oLookup[key].DELETE === true;
                }
            }

            return false;
        },
 
    }  
});