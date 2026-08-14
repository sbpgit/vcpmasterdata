sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",

], (Controller, JSONModel, Filter, FilterOperator) => {
    "use strict";
    var that;
    return Controller.extend("vcpapp.assemblycomponents.controller.Details", {
        onInit() {
            that = this;
            that.oGModel = that.getOwnerComponent().getModel("oGModel");
            that.oModel = that.getOwnerComponent().getModel("BModel");
            that.oViewModel = new JSONModel({
                selectedItem: {}
            });
            that.getView().setModel(that.oViewModel, "detailView");
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("Details").attachPatternMatched(this._onPatternMatched, this);
        },

        _onPatternMatched: function (oEvent) {
            var oArgs = oEvent.getParameter("arguments");  // Get parameters passed during navigation

            // Create an object with the route parameters
            var oSelectedItem = {
                LOCATION_ID: oArgs.location,
                LOCATION_DESC: oArgs.locationDesc,
                ASSEMBLY: oArgs.assembly,
                ASMB_DESC: oArgs.assemblyDesc,
                COMPONENT: oArgs.component,
                COMP_TYPE: oArgs.compType,
                COMP_DESC: oArgs.compDesc,
                COMP_QTY: oArgs.compQty,
                VALID_FROM: oArgs.validFrom,
                VALID_TO: oArgs.validTo 
            };

            // Update the view model with the selected item
            this.oViewModel.setProperty("/selectedItem", oSelectedItem);
        },
        onNavBack: function () {
            if (document.referrer) {
                
                window.history.back();
            } else {
                
                window.location.href = '/';  
            }
        }
    })
});