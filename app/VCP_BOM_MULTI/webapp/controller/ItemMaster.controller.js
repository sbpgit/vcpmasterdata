sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/ui/core/mvc/XMLView"
  ],
  function (
    Controller, JSONModel, Filter, FilterOperator, MessageToast, XMLView
  ) {
    "use strict";
    var that, oGModel;
    return Controller.extend("vcpapp.vcpbommulti.controller.ItemMaster", {
      /**
       * Called when a controller is instantiated and its View controls (if available) are already created.
       * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
       */
      onInit: function () {
        that = this;
        that.oModel = new JSONModel();
        this.oModel.setSizeLimit(1000);
        if(sap.ushell){
          that.sUser = sap.ushell.Container.getService("UserInfo").getEmail()
        }
        if(!that.sUser){
            that.sUser='null';
        }
        this.bus = sap.ui.getCore().getEventBus();
        this.bus.subscribe("data", "refreshMaster", this.refreshMaster, this);
        this.bus.publish("nav", "toBeginPage", {
          viewName: this.getView().getProperty("viewName"),
        });
      },
      /**
       * This function is to refreshing Master page data.
       */
      refreshMaster: function () {
        this.onAfterRendering();
      },
      onAfterRendering: function () {
        that = this;
        oGModel = this.getView().getModel("oGModel");
        oGModel.setProperty("/prdId", '');
        oGModel.setProperty("/locId", '');
        var oModel = that.getOwnerComponent().getModel("BModel");
        sap.ui.core.BusyIndicator.show();
        //Get service
        oModel.callFunction("/getBOMLocProdNode", {
           headers: {
          "x-user-id": that.sUser,
        },
          success: function (oData) {
            sap.ui.core.BusyIndicator.hide();
            var oDataModel = new sap.ui.model.json.JSONModel();
           let aData = JSON.parse(oData.getBOMLocProdNode)
            if (aData.length > 0) {
              // aData = aData.filter(item => item.PROD_TYPE === 'KMAT' || item.PROD_TYPE==='ZVEH');
              aData = aData.sort((a, b) => (a.PRODUCT_ID.toString().toLowerCase() > b.PRODUCT_ID.toString().toLowerCase()) ? 1 : -1)
              oDataModel.setData({
                results: aData
              });
              if(aData[0].ACCESS_NODE){
                aData[0].ACCESS_NODE= " / "+aData[0].ACCESS_NODE;
              }
              that.byId("bomList").setModel(oDataModel);
              oGModel.setProperty("/prdId", aData[0].PRODUCT_ID);
              oGModel.setProperty("/locId", aData[0].LOCATION_ID);
              oGModel.setProperty("/prdIdDesc", aData[0].PROD_DESC);
              oGModel.setProperty("/locIdDesc", aData[0].LOCATION_DESC);
              oGModel.setProperty("/accessNode", aData[0].ACCESS_NODE);
              // Setting the default selected item for table
              that.byId("bomList").setSelectedItem(that.byId("bomList").getItems()[0], true);
              // Calling function to navigate to Item detail page
              that.onhandlePress();
            }
          },
          error: function () {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("Failed to get Data");
          },
        });
      },
            onhandlePress: function (oEvent) {
              oGModel = this.getView().getModel("oGModel");
      
              if (oEvent) {
                var sSelItem = oEvent
                  .getSource()
                  .getSelectedItem()
                  .getBindingContext()
                  .getObject();
                  if(sSelItem.ACCESS_NODE && !sSelItem.ACCESS_NODE.includes("/")){
                    sSelItem.ACCESS_NODE=" / "+sSelItem.ACCESS_NODE;
                  }
                // Set the selected values to get the details
                oGModel.setProperty("/prdId", sSelItem.PRODUCT_ID);
                oGModel.setProperty("/locId", sSelItem.LOCATION_ID);
                oGModel.setProperty("/prdIdDesc", sSelItem.PROD_DESC);
                oGModel.setProperty("/locIdDesc", sSelItem.LOCATION_DESC);
                oGModel.setProperty("/accessNode",  sSelItem.ACCESS_NODE);
              }
              // Calling Item Detail page
              that.getOwnerComponent().runAsOwner(async function () {
                if (!that.oDetailView) {
                  try {
                    // that.oDetailView = sap.ui.view({
                    //   viewName: "vcpapp.vcpbommulti.view.ItemDetail",
                    //   type: "XML",
                    // });
                    that.oDetailView = await sap.ui.core.mvc.XMLView.create({
                      viewName: "vcpapp.vcpbommulti.view.ItemDetail"
                    });
                    that.bus.publish("flexible", "addDetailPage", that.oDetailView);
                    that.bus.publish("nav", "toDetailPage", {
                      viewName: that.oDetailView.getViewName(),
                    });
                    //here reset the validity datepicker to current Date
                    that.bus.publish("nav", "setDefault", {});
                  } catch (e) {
                    that.oDetailView.onAfterRendering();
                  }
                } else {
                  that.bus.publish("nav", "toDetailPage", {
                    viewName: that.oDetailView.getViewName(),
                  });
                   //here reset the validity datepicker to current Date
                   that.bus.publish("nav", "setDefault", {});
                }
              });
            },
        /**
         * Called when something is entered into the search field.
         * @param {object} oEvent -the event information.
         */
  
        onSearch: function (oEvent) {
          var sQuery =
              oEvent.getParameter("value") || oEvent.getParameter("newValue"),
            oFilters = [];
          if (sQuery !== "") {
            oFilters.push(
              new Filter({
                filters: [
                  new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                  new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
                  new Filter("PROD_DESC", FilterOperator.Contains, sQuery),
                  new Filter("LOCATION_DESC", FilterOperator.Contains, sQuery),
                  new Filter("ACCESS_NODE", FilterOperator.Contains, sQuery)
                ],
                and: false,
              })
            );
          }
          that.byId("bomList").getBinding("items").filter(oFilters);
        },
    });
  }
);