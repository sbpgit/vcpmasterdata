sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/f/library"
], (Controller,JSONModel,fioriLibrary) => {
    "use strict";

    return Controller.extend("vcpconfigprod.controller.View1", {
        onInit: function () {
      
        },

        onTabSelect: function(oEvent) {
    var selectedKey = oEvent.getParameter("key");
    var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

    switch(selectedKey) {
        case "partial":
            oRouter.navTo("View1", {}, true); 
            break;
        case "config":
            oRouter.navTo("ItemMaster", {}, true);
            break;
        case "location":
            oRouter.navTo("View1", {}, true);
            break;
        default:
            break;
    }
}

    
    });
});


