sap.ui.define([
    "vcpapp/vcpallproducts/controller/BaseController",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/Device",
    "sap/ui/core/Fragment",
    "../model/formatter"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (BaseController,
        MessageToast,
        MessageBox,
        JSONModel,
        Filter,
        FilterOperator,
        Device,
        Fragment,
        formatter) {
        "use strict";
        var that, oGModel;

        return BaseController.extend("vcpapp.vcpallproducts.controller.Home", {
            formatter: formatter,
            onInit: function () {

                that = this;
                that.oListModel = new JSONModel();
                that.SearchModel = new JSONModel();
                that.SearchDescModel = new JSONModel();
                that.oGModel = that.getOwnerComponent().getModel("oGModel");
 
                that.prodModel = new JSONModel();
                that.prodDescModel = new JSONModel();
                // that.oListModel.setSizeLimit(5000);
                // this.viewDetails = new JSONModel();
                // this.variantModel = new JSONModel();
                // that.prodModel.setSizeLimit(5000);
                // that.variantModel.setSizeLimit(5000);
                // that.viewDetails.setSizeLimit(5000);


                // Declaring Value Help Dialogs
                this._oCore = sap.ui.getCore();
                if (!this._valueHelpDialogProd) {
                    this._valueHelpDialogProd = sap.ui.xmlfragment(
                        "vcpapp.vcpallproducts.view.ProdDialog",
                        this
                    );
                    this.getView().addDependent(this._valueHelpDialogProd);
                }
                if (!this.settingsDialog) {
                    this.settingsDialog = sap.ui.xmlfragment("vcpapp.vcpallproducts.fragments.settings", this);
                }

                if (!this.KmatDialog) {
                    this.KmatDialog = sap.ui.xmlfragment("vcpapp.vcpallproducts.fragments.Kmat", this);
                }
                if (!this._valueHelpDialogProdDesc) {
                    this._valueHelpDialogProdDesc = sap.ui.xmlfragment(
                        "vcpapp.vcpallproducts.view.ProdDescDialog",
                        this
                    );
                    this.getView().addDependent(this._valueHelpDialogProdDesc);
                }
                //Pradeep for variant//

                this.oProd = this.byId("prodInputPRD");
                this.oProdDesc = this.byId("prodDescInput");

                that._valueHelpDialogProd.setTitleAlignment("Center");
                that._valueHelpDialogProdDesc.setTitleAlignment("Center");


                this.oProdList = this._oCore.byId(
                    this._valueHelpDialogProd.getId() + "-list"
                );

                this.oProdDescList = this._oCore.byId(
                    this._valueHelpDialogProdDesc.getId() + "-list"
                );
                sap.ui.core.BusyIndicator.show();
                // Authentications added to getRolesLocProd service 
                that.getOwnerComponent().getModel("BModel").callFunction("/getProdAsmbComp", {
                    headers: {
                        "x-user-id": this.getUser()
                    },
                    method: "GET",
                    urlParameters: {
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        that.data = oData.results;
                        that.oList = that.byId("prodListPRD");
                        // that.prodData = that.oList.getBinding("items").getModel().getData().results
                        // that.oListModel.setData({
                        //     results: oData.results,
                        // });
                        // that.oList.setModel(that.oListModel);
                        // that.oListModel.setSizeLimit(5000);


                        let aProds = removeDuplicate(oData.results, 'PRODUCT_ID');
                        that.oListModel.setData({
                            results: aProds,
                        });
                        that.oList.setModel(that.oListModel);

                        that.prodModel.setData({
                            results: aProds,
                        });
                       
                        sap.ui.getCore().byId("prodSlctListAPPRD").setModel(that.prodModel);


                        function removeDuplicate(array, key) {
                            var check = new Set();
                            return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                        }

                        that.prodType = removeDuplicate(oData.results, 'PROD_TYPE');
                        that.prodType.unshift({
                            key: "All",
                            PROD_TYPE: "All"
                        })

                        that.prodDescModel.setData({
                            prodTypeItems: that.prodType
                        });

                        that.byId("prodTypePRD").setModel(that.prodDescModel);
                        sap.ui.core.BusyIndicator.hide();
                    },
                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("error");
                    },
                });
                this.calculateDynamicRowCount();
                window.addEventListener("resize", this.calculateDynamicRowCount.bind(this));
            },

            onAfterRendering: function () {
                // sap.ui.core.BusyIndicator.show();
                that.skip = 0;
                that.filteredArray = [];
                that.deletedArray = [];
                that.aFilters = [];
                that.viewDetails = new JSONModel();
                that.variantModel = new JSONModel();
                // that.getVariantData();
            },
            calculateDynamicRowCount: function () {
                const oTable = this.getView().byId("prodListPRD");

                if (!oTable) return;
                const HEADER_HEIGHT = 158;
                const ROW_HEIGHT = 38;

                const screenHeight = window.innerHeight;
                const availableHeight = screenHeight - HEADER_HEIGHT;

                const rowCount = Math.floor(availableHeight / ROW_HEIGHT);

                oTable.setVisibleRowCount(rowCount);
            },
            removeDuplicate(array, key1, key2) {
                const seen = new Set();

                return array.filter(item => {
                    // Create a unique combination string based on the two properties
                    const key = `${item[key1]}|${item[key2]}`;

                    // Check if the combination is already in the Set
                    if (seen.has(key)) {
                        return false; // Skip if combination is a duplicate
                    }

                    // Add the combination to the Set and include the item in the result
                    seen.add(key);
                    return true;
                });
            },
            dynamicSortMultiple: function () {
                let props = arguments;
                const that = this;
                return function (obj1, obj2) {
                    var i = 0,
                        result = 0,
                        numberOfProperties = props.length;
                    while (result === 0 && i < numberOfProperties) {
                        result = that.dynamicSort(props[i])(obj1, obj2);
                        i++;
                    }
                    return result;
                };
            },
            dynamicSort: function (property) {
                var sortOrder = 1;
                if (property[0] === "-") {
                    sortOrder = -1;
                    property = property.substr(1);
                }
                return function (a, b) {
                    var result =
                        a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
                    return result * sortOrder;
                };
            },

            /**
       * This function is called when click on Value help on Input box.
       * In this function based in sId will open the dialogs.
       * @param {object} oEvent -the event information.
       */
            handleValueHelp: function (oEvent) {
                var sId = oEvent.getParameter("id");
                // Prod Dialog
                if (sId.includes("prodInputPRD")) {
                    //
                    // that.oProdList.removeSelections();
                    // let aDat = sap.ui.getCore().byId("prodSlctListAPPRD").getBinding("items").getContexts();
                    let aDat = that.removeDuplicate(that.data, "PRODUCT_ID")

                    
                    // aDat.forEach(function (context) {
                    //     allData.push(context.getObject());
                    // });
                     that.prodModel = new JSONModel();
                    that.prodModel.setSizeLimit(aDat.length);
                    sap.ui.getCore().byId("prodSlctListAPPRD").setGrowingThreshold(aDat.length);
                    that.prodModel.setData({
                        results: aDat
                    })
                    sap.ui.getCore().byId("prodSlctListAPPRD").setModel(that.prodModel)
                    let aTokens = this.getView().byId("prodInputPRD").getTokens();
                    let prodItems = sap.ui.getCore().byId("prodSlctListAPPRD").getItems();
                    if (aTokens.length > 0 && prodItems.length > 0) {
                        aTokens.forEach(el => {
                            let iIndex = Array.from(prodItems).findIndex(f => f.getCells()[0].mProperties.title == el.mProperties.key)
                            if (iIndex != -1) {
                                sap.ui.getCore().byId("prodSlctListAPPRD").getItems()[iIndex].setSelected(true);
                            }
                        })
                    }
                    that._valueHelpDialogProd.open();
                    // Prod Desc Dialog
                } else if (sId.includes("prodDescInput")) {
                    that._valueHelpDialogProdDesc.open();
                }

            },
            onSelProd:function(oEvent){
                var oEv = oEvent.getSource()

            },
            //Token change function
            tokenChange: function () {
                that.oProdList.removeSelections();
                setTimeout(() => {
                    let aTokens = this.getView().byId("prodInputPRD").getTokens();
                    let prodItems = sap.ui.getCore().byId("prodSlctListAPPRD").getItems();
                    if (aTokens.length > 0 && prodItems.length > 0) {
                        aTokens.forEach(el => {
                            let iIndex = Array.from(prodItems).findIndex(f => f.getTitle() == el.mProperties.key)
                            if (iIndex != -1) {
                                that.oProdList.getItems()[iIndex].setSelected(true);
                            }
                        })
                    }
                }, 500);
            },
            /**
               * Called when 'Close/Cancel' button in any dialog is pressed.
               * In this function based in sId will close the dialogs.
               */
            handleClose: function (oEvent) {
                var sId = oEvent.getParameter("id");

                // Prod Dialog
                if (sId.includes("prodSlct")) {
                    that._oCore
                        .byId(this._valueHelpDialogProd.getId() + "-searchField")
                        .setValue("");
                    if ( sap.ui.getCore().byId("prodSlctListAPPRD").getBinding("items")) {
                         sap.ui.getCore().byId("prodSlctListAPPRD").getBinding("items").filter([]);
                    }
                    // Component Dialog
                } else if (sId.includes("prodDesc")) {
                    that._oCore
                        .byId(this._valueHelpDialogProdDesc.getId() + "-searchField")
                        .setValue("");
                    if (that.oProdDescList.getBinding("items")) {
                        that.oProdDescList.getBinding("items").filter([]);
                    }

                }
            },

            /**
             * Called when something is entered into the search field.
             * @param {object} oEvent -the event information.
             */
            handleSearch: function (oEvent) {
                var sQuery =
                    oEvent.getParameter("value") || oEvent.getParameter("newValue"),
                    sId = oEvent.getParameter("id"),
                    oFilters = [];
                // Check if search filter is to be applied
                sQuery = sQuery ? sQuery.trim() : "";

                // Product
                if (sId.includes("prodSlct")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                                    new Filter("PROD_DESC", FilterOperator.Contains, sQuery)
                                ],
                                and: false,
                            })
                        );
                    }
                    sap.ui.getCore().byId("prodSlctListAPPRD").getBinding("items").filter(oFilters);
                    // Component
                } else if (sId.includes("prodDesc")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("PROD_DESC", FilterOperator.Contains, sQuery)
                                ],
                                and: false,
                            })
                        );
                    }
                    that.oProdDescList.getBinding("items").filter(oFilters);

                }
                else if (sId.includes("GenSearch")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("VARIANTNAME", FilterOperator.Contains, sQuery),
                                    new Filter("USER", FilterOperator.Contains, sQuery),
                                    // new Filter("SCOPE", FilterOperator.Contains, sQuery)
                                ],
                                and: false,
                            })
                        );
                    }
                    sap.ui.getCore().byId("varNameListPRD").getBinding("items").filter(oFilters);
                }

            },

            /**
             * This function is called when selection on dialogs list.
             * Selections will be made based on sId.
             * @param {object} oEvent -the event information.
             */
            onSelProdType: function (oEvent) {
                var selectedLocItem = oEvent.getParameters().selectedItem.getKey();

                // var selectedLocItem = oEvent.getParameters().selectedItem.getTitle();
                that.byId("prodTypePRD").setSelectedKey(selectedLocItem);
                if (that.oGModel.getProperty("/defaultType") !== selectedLocItem) {
                    that.byId("idMatList123PRD").setModified(true);
                }
                that.oGModel.setProperty("/setType", selectedLocItem);
            },
            handleSelection: function (oEvent) {
                var sId = oEvent.getParameter("id"),
                    oItem = oEvent.getParameter("selectedItems"),
                    aSelectedItems,
                    aODdata = [];
                var descData = [];
                if (sId.includes("prodSlct")) {
                    this.oProd = that.byId("prodInputPRD");
                    var aSelectedProd = oEvent.getParameter("selectedContexts");
                    that.oProd.removeAllTokens();
                    that.aFilters;
                    var oTokenProd = {}, newToken = [];

                    // if (that.aFilters && that.aFilters.length > 0) {
                    //     that.aFilters.forEach(function (oItem) {
                    //         that.oProd.addToken(
                    //             new sap.m.Token({
                    //                 key: oItem.aFilters[0].oValue1,
                    //                 text: oItem.aFilters[0].oValue1,
                    //                 editable:false
                    //             })
                    //         );
                    //     });
                    // }
                    if (aSelectedProd) {
                        aSelectedProd.forEach(oContext => {
                            that.oProd.addToken(
                                new sap.m.Token({
                                    key: oContext.getObject().PRODUCT_ID,
                                    text: oContext.getObject().PRODUCT_ID,
                                    editable: false
                                })
                            )
                            oTokenProd = {
                                FIELD: "Product",
                                VALUE: oContext.getObject().PRODUCT_ID
                            }
                            newToken.push(oTokenProd)
                        })
                    }
                    sap.ui.getCore().byId("prodSlctListAPPRD").getBinding("items").filter([]);
                    // newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                    // if (that.finaloTokens.length > 0) {
                    //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                    // }
                    // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                    //     that.byId("idMatList123PRD").setModified(true);
                    // }

                }
                else if (sId.includes("prodDesc")) {
                    this.oProdDesc = that.byId("prodDescInput");
                    var aSelectedProd = oEvent.getParameter("selectedItems");
                    that.oProdDesc.removeAllTokens();
                    if (aSelectedProd && aSelectedProd.length > 0) {

                        aSelectedProd.forEach(function (oItem) {
                            that.oProdDesc.addToken(
                                new sap.m.Token({
                                    key: oItem.getTitle(),
                                    text: oItem.getTitle(),
                                    editable: false
                                })
                            );
                        });
                    }
                }
            },
            handleProdChange: function (oEvent) {

                var oEv = oEvent.getParameters().listItems;

                oEv.forEach((e) => {
                    if (e) {
                        if (e.mProperties.selected == true) {
                            that.aFilters.push(
                                new Filter({
                                    filters: [
                                        new Filter("PRODUCT_ID", FilterOperator.Contains, e.mProperties.title)
                                    ],
                                    and: false,
                                })
                            );
                        } else {
                            that.aFilters.forEach((el) => {
                                if (el.aFilters[0].oValue1 == e.mProperties.title) {
                                    var index = that.aFilters.findIndex(i => i.aFilters[0].oValue1 == e.mProperties.title)
                                    if (index >= 0) {
                                        that.aFilters.splice(index, 1);
                                    }

                                }
                            })
                        }

                    }
                })

            },

            /**
             * 
             * @param {*} oEvent 
             */
            onGetData: function (oEvent) {
                var that = this;
                sap.ui.core.BusyIndicator.show();

                var aProduct = that.byId("prodInputPRD").getTokens();
                var aProdType = that.byId("prodTypePRD").getSelectedKey();

                var oFilters = [];

                if (aProduct.length > 0) {
                    for (var s = 0; s < aProduct.length; s++) {
                        oFilters.push(
                            new sap.ui.model.Filter("PRODUCT_ID", sap.ui.model.FilterOperator.EQ, aProduct[s].getText())
                        );
                    }
                }

                if (aProdType && aProdType !== "All") {
                    oFilters.push(
                        new sap.ui.model.Filter("PROD_TYPE", sap.ui.model.FilterOperator.EQ, aProdType)
                    );
                }

                var oTable = this.getView().byId("prodListPRD");
                var oBinding = oTable.getBinding("rows");
                if (oBinding) {
                    oBinding.filter(oFilters);
                }

                var aFilteredContexts = oBinding.getCurrentContexts();
                var aFilteredData = aFilteredContexts.map(function (oCtx) {
                    return oCtx.getObject();
                });

                for (var i = 0; i < aFilteredData.length; i++) {
                    for (var k = 0; k < that.data.length; k++) {
                        if (aFilteredData[i].PRODUCT_ID === that.data[k].PRODUCT_ID) {
                            that.filteredArray.push(that.data[k]);
                            break;
                        }
                    }
                }
                sap.ui.core.BusyIndicator.hide();
            },
            onSearch: function (oEvent) {
                that.oGModel.setProperty("/searchFlag", "X");
                var sQuery = that.byId("idSearchPRD").getValue(),
                    oFilters = [];
                sQuery = sQuery ? sQuery.trim() : "";
                if (that.filteredArray.length > 0) {
                    var newModel = new JSONModel();
                    newModel.setData({ results: that.filteredArray });
                    that.byId("prodListPRD").setModel(newModel);
                }
                if (sQuery !== "") {
                    oFilters.push(
                        new Filter({
                            filters: [
                                new Filter("REF_PRODID", FilterOperator.Contains, sQuery),
                                new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                                new Filter("PROD_DESC", FilterOperator.Contains, sQuery),
                                new Filter("PROD_FAMILY", FilterOperator.Contains, sQuery),
                                new Filter("PROD_GROUP", FilterOperator.Contains, sQuery),
                                new Filter("PROD_TYPE", FilterOperator.Contains, sQuery),
                            ],
                            and: false,
                        })
                    );

                }
                that.byId("prodListPRD").getBinding("rows").filter(oFilters);
                // var sCount = that.byId("prodListPRD").getBinding("rows").oList.length
                // oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
                that.onUpdateCount()

            },
            getUser: function () {
                var vUser;
                if (sap.ushell.Container) {
                    let email = sap.ushell.Container.getService("UserInfo").getUser().getEmail();
                    vUser = (email) ? email : "";
                }
                if (!vUser) {
                    vUser = 'null';
                }
                return vUser;
            },
            //#Variant Code Start//
            getVariantData: function () {
                var ndData = [];
                var dData = [], uniqueName = [];
                that.uniqueName = [];
                sap.ui.core.BusyIndicator.show();
                var variantUser = this.getUser();
                // var variantUser =  "pradeepkumardaka@sbpcorp.in" ;
                var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
                that.oGModel.setProperty("/UserId", variantUser);
                // Define the filters
                var oFilterAppName1 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, appName);
                var oFilterUser = new sap.ui.model.Filter("USER", sap.ui.model.FilterOperator.EQ, variantUser);

                var oFilterAppName2 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, appName);
                var oFilterScope = new sap.ui.model.Filter("SCOPE", sap.ui.model.FilterOperator.EQ, "Public");

                var oFilterAppName3 = new sap.ui.model.Filter("APPLICATION_NAME", sap.ui.model.FilterOperator.EQ, 'DefaultMulti');
                var oFilterUser1 = new sap.ui.model.Filter("USER", sap.ui.model.FilterOperator.EQ, variantUser);

                var oFilterCondition1 = new sap.ui.model.Filter({
                    filters: [oFilterAppName1, oFilterUser],
                    and: true // Combine with AND
                });

                var oFilterCondition2 = new sap.ui.model.Filter({
                    filters: [oFilterAppName2, oFilterScope],
                    and: true // Combine with AND
                });

                var oFilterCondition3 = new sap.ui.model.Filter({
                    filters: [oFilterAppName3, oFilterUser1],
                    and: true // Combine with AND
                });

                var oFinalFilter = new sap.ui.model.Filter({
                    filters: [oFilterCondition1, oFilterCondition2, oFilterCondition3],
                    and: false // Combine with OR
                });

                this.getView().getModel("BModel").read("/getVariantHeader", {
                    filters: [oFinalFilter],
                    success: function (oData) {
                        that.oGModel.setProperty("/headerDetails", oData.results);
                        if (oData.results.length === 0) {
                            that.oGModel.setProperty("/variantDetails", "");
                            that.oGModel.setProperty("/fromFunction", "X");
                            uniqueName.unshift({
                                "VARIANTNAME": "Standard",
                                "VARIANTID": "0",
                                "DEFAULT": "Y",
                                "REMOVE": false,
                                "CHANGE": false,
                                "USER": "SAP",
                                "SCOPE": "Public"
                            })
                            that.oGModel.setProperty("/viewNames", uniqueName);
                            that.oGModel.setProperty("/defaultDetails", "");
                            that.viewDetails.setData({
                                items12: uniqueName
                            });
                            that.varianNames = uniqueName;
                            that.byId("idMatList123PRD").setModel(that.viewDetails);
                            that.UniqueDefKey = uniqueName[0].VARIANTID;
                            that.byId("idMatList123PRD").setDefaultKey(uniqueName[0].VARIANTID);
                            that.byId("idMatList123PRD").setSelectedKey(uniqueName[0].VARIANTID);
                            var Default = "Standard";
                            if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                                var newVariant = that.oGModel.getProperty("/newVariant");
                                that.handleSelectPress(newVariant[0].VARIANTNAME);
                                that.oGModel.setProperty("/newVaraintFlag", "");
                            } else {
                                that.handleSelectPress(Default);
                            }
                        }
                        else {
                            for (var i = 0; i < oData.results.length; i++) {
                                if (oData.results[i].DEFAULT === "Y" && oData.results[i].USER === variantUser) {
                                    dData.push(oData.results[i]);
                                    that.UniqueDefKey = oData.results[i].VARIANTID;
                                    that.byId("idMatList123PRD").setDefaultKey((oData.results[i].VARIANTID));
                                    that.byId("idMatList123PRD").setSelectedKey((oData.results[i].VARIANTID))
                                }
                                if (oData.results[i].USER !== variantUser) {
                                    oData.results[i].CHANGE = false;
                                    oData.results[i].REMOVE = false;
                                    oData.results[i].ENABLE = false;
                                }
                                ndData.push(oData.results[i]);
                            }

                            if (dData.length > 0) {
                                that.oGModel.setProperty("/defaultVariant", dData);
                            }
                            that.oGModel.setProperty("/VariantData", ndData);

                            that.getTotalVariantDetails();
                        }
                    },
                    error: function (oData, error) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("error while loading variant details");
                    },
                });
            },
            getTotalVariantDetails: function () {
                var aData = [], uniqueName = [], details = {}, defaultDetails = [], oFilters = [];
                var headerData = that.oGModel.getProperty("/VariantData");
                if (headerData.length > 0) {
                    for (var i = 0; i < headerData.length; i++) {
                        oFilters.push(new Filter("VARIANTID", FilterOperator.EQ, headerData[i].VARIANTID));
                    }
                }
                var userVariant = that.oGModel.getProperty("/UserId");
                this.getOwnerComponent().getModel("BModel").read("/getVariant", {
                    filters: [oFilters],
                    success: function (oData) {
                        that.oGModel.setProperty("/fieldDetails", oData.results);
                        var variantNewData = oData.results;
                        aData = variantNewData.map(item1 => {
                            const item2 = headerData.find(item2 => item2.VARIANTID === item1.VARIANTID);
                            return item2 ? { ...item1, ...item2 } : { ...item1 };
                        });
                        that.oGModel.setProperty("/variantDetails", aData);
                        if (aData.length > 0) {
                            aData = aData.filter(id => id.VARIANTNAME !== "defaultMulti" && id.APPLICATION_NAME !== "DefaultMulti")
                            uniqueName = that.removeDuplicate(aData, "VARIANTNAME");
                            that.oGModel.setProperty("/saveBtn", "");
                            for (var k = 0; k < uniqueName.length; k++) {
                                if (uniqueName[k].DEFAULT === "Y" && uniqueName[k].USER === userVariant) {
                                    var Default = uniqueName[k].VARIANTNAME;
                                    details = {
                                        "VARIANTNAME": uniqueName[k].VARIANTNAME,
                                        "VARIANTID": uniqueName[k].VARIANTID,
                                        "USER": uniqueName[k].USER,
                                        "DEFAULT": "N"
                                    };
                                    defaultDetails.push(details);
                                    details = {};
                                }
                            }
                        }

                        that.oGModel.setProperty("/fromFunction", "X");
                        if (Default) {
                            uniqueName.unshift({
                                "VARIANTNAME": "Standard",
                                "VARIANTID": "0",
                                "DEFAULT": "N",
                                "REMOVE": false,
                                "CHANGE": false,
                                "USER": "SAP",
                                "SCOPE": "Public"
                            })
                            that.oGModel.setProperty("/viewNames", uniqueName);
                            that.variantModel.setData({
                                items12: uniqueName
                            });
                            that.varianNames = uniqueName;
                            that.oGModel.setProperty("/defaultDetails", defaultDetails);
                            that.byId("idMatList123PRD").setModel(that.variantModel);
                            if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                                var newVariant = that.oGModel.getProperty("/newVariant");
                                that.handleSelectPress(newVariant[0].VARIANTNAME);
                                if (newVariant[0].DEFAULT === "Y") {
                                    that.UniqueDefKey = newVariant[0].VARIANTID;
                                    that.byId("idMatList123PRD").setDefaultKey((newVariant[0].VARIANTID));
                                }
                                that.byId("idMatList123PRD").setSelectedKey((newVariant[0].VARIANTID))
                                that.oGModel.setProperty("/newVaraintFlag", "");
                            } else {
                                that.handleSelectPress(Default);
                            }
                        } else {
                            uniqueName.unshift({
                                "VARIANTNAME": "Standard",
                                "VARIANTID": "0",
                                "DEFAULT": "Y",
                                "REMOVE": false,
                                "CHANGE": false,
                                "USER": "SAP",
                                "SCOPE": "Public"
                            })
                            that.oGModel.setProperty("/viewNames", uniqueName);
                            that.oGModel.setProperty("/defaultDetails", "");

                            that.viewDetails.setData({
                                items12: uniqueName
                            });
                            that.varianNames = uniqueName;
                            that.byId("idMatList123PRD").setModel(that.viewDetails);
                            var Default = "Standard";
                            if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                                var newVariant = that.oGModel.getProperty("/newVariant");
                                that.handleSelectPress(newVariant[0].VARIANTNAME);
                                if (newVariant[0].DEFAULT === "Y") {
                                    that.UniqueDefKey = newVariant[0].VARIANTID;
                                    that.byId("idMatList123PRD").setDefaultKey((newVariant[0].VARIANTID));
                                }
                                that.byId("idMatList123PRD").setSelectedKey((newVariant[0].VARIANTID))
                                that.oGModel.setProperty("/newVaraintFlag", "");
                            } else {
                                that.UniqueDefKey = uniqueName[0].VARIANTID;
                                that.byId("idMatList123PRD").setDefaultKey((uniqueName[0].VARIANTID));
                                that.byId("idMatList123PRD").setSelectedKey((uniqueName[0].VARIANTID));
                                that.handleSelectPress(Default);
                            }
                        }

                    },
                    error: function (oData, error) {
                        sap.ui.core.BusyIndicator.hide()
                        MessageToast.show("error while loading variant details");
                    },
                });
            },
            /**
           * On selection of VIEW in POPOVER fragment.
           * @param {*} oEvent 
           */
            handleSelectPress: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var oLoc, oProd, oTokens = {}, custToken = [];
                that.locProdFilters = [];
                that.finaloTokens = [];
                var oTableItems = that.oGModel.getProperty("/variantDetails");
                that.byId("idMatList123PRD").setModified(false);
                var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");

                that.oGModel.setProperty("/setType", "All");
                that.oGModel.setProperty("/setProduct", []);
                that.oGModel.setProperty("/defaultType", "");
                that.oGModel.setProperty("/defaultProduct", "");
                that.oGModel.setProperty("/defaultCustomer", []);
                if (that.oGModel.getProperty("/fromFunction") === "X") {
                    that.oGModel.setProperty("/fromFunction", "");
                    that.selectedApp = oEvent;
                    that.oGModel.setProperty("/variantName", that.selectedApp);
                }
                else {
                    that.selectedApp = oEvent.getSource().getTitle().getText();
                    that.oGModel.setProperty("/variantName", that.selectedApp);
                }
                if (that.selectedApp !== "Standard") {
                    for (var i = 0; i < oTableItems.length; i++) {
                        if (that.selectedApp === oTableItems[i].VARIANTNAME && oTableItems[i].APPLICATION_NAME === appName) {


                            if (oTableItems[i].FIELD.includes("Product")) {
                                var oCustTemplate = new sap.m.Token({
                                    key: oTableItems[i].FIELD_CENTER,
                                    text: oTableItems[i].VALUE
                                });
                                custToken.push(oCustTemplate);
                                oCustTemplate = {};
                                oTokens = {
                                    FIELD: oTableItems[i].FIELD,
                                    VALUE: oTableItems[i].FIELD_CENTER
                                }
                                that.finaloTokens.push(oTokens);
                                that.oGModel.setProperty("/defaultProduct", custToken);
                            }
                            if (oTableItems[i].FIELD.includes("Product Type")) {
                                oLoc = oTableItems[i].VALUE;
                                that.oGModel.setProperty("/defaultType", oLoc);
                                var sFilter = new sap.ui.model.Filter({
                                    path: "PRODUCT_TYPE",
                                    operator: sap.ui.model.FilterOperator.EQ,
                                    value1: oTableItems[i].VALUE,
                                });
                                that.locProdFilters.push(sFilter);
                            }

                        }
                    }
                    // that.oProd.setValue(oProd);
                    that.byId("prodInputPRD").removeAllTokens();
                    this._valueHelpDialogProd
                        .getAggregation("_dialog")
                        .getContent()[1]
                        .removeSelections();

                    if (custToken.length > 0) {
                        custToken.forEach(item => {
                            that.oProd.addToken(new sap.m.Token({
                                key: item.getKey(),
                                text: item.getText(),
                                editable: false
                            })
                            )
                        })
                        that.oGModel.setProperty("/setProduct", custToken);
                    }
                    if (oLoc) {
                        that.byId("prodTypePRD").setSelectedKey(oLoc)
                        that.oGModel.setProperty("/setType", oLoc);
                    }
                    sap.ui.core.BusyIndicator.hide();
                }
                else {
                    // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id=>id.APPLICATION_NAME == "DefaultMulti" && id.VARIANTNAME=="defaultMulti");       
                    // if(headerDetails.length){
                    //     let oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id=>id.VARIANTID == headerDetails[0].VARIANTID);
                    //     for (var i = 0; i < oTableItems.length; i++) {
                    //         if (oTableItems[i].FIELD.includes("Partial Product")) {
                    //             var oCustTemplate = new sap.m.Token({
                    //                 key: oTableItems[i].FIELD_CENTER,
                    //                 text: oTableItems[i].VALUE
                    //             });
                    //             custToken.push(oCustTemplate);
                    //             oCustTemplate = {};
                    //             oTokens = {
                    //                 FIELD: oTableItems[i].FIELD,
                    //                 VALUE: oTableItems[i].FIELD_CENTER
                    //             }
                    //             that.finaloTokens.push(oTokens);
                    //             that.oGModel.setProperty("/defaultProduct", custToken);
                    //         }
                    //         if (oTableItems[i].FIELD.includes("Product Type")) {
                    //             oLoc = oTableItems[i].VALUE;
                    //             that.oGModel.setProperty("/defaultType", oLoc);
                    //             var sFilter = new sap.ui.model.Filter({
                    //                 path: "PRODUCT_TYPE",
                    //                 operator: sap.ui.model.FilterOperator.EQ,
                    //                 value1: oTableItems[i].VALUE,
                    //             });
                    //             that.locProdFilters.push(sFilter);
                    //         }
                    //     }
                    //     that.byId("prodInputPRD").removeAllTokens();
                    // this._valueHelpDialogProd
                    //     .getAggregation("_dialog")
                    //     .getContent()[1]
                    //     .removeSelections();

                    // if (custToken.length > 0) {
                    //     custToken.forEach(item => {
                    //         that.oProd.addToken(new sap.m.Token({
                    //             key: item.getKey(),
                    //             text: item.getText(),
                    //             editable: false
                    //         })
                    //         )
                    //     })
                    //     that.oGModel.setProperty("/setProduct", custToken);
                    // }
                    // if (oLoc) {
                    //     that.byId("prodTypePRD").setSelectedKey(oLoc)
                    //     that.oGModel.setProperty("/setType", oLoc);
                    // }
                    // }
                    // else{
                    that.byId("prodInputPRD").removeAllTokens();
                    that.byId("prodTypePRD").setSelectedKey("All")
                    // }
                    sap.ui.core.BusyIndicator.hide();
                }
            },
            /**
             * On Press of drop down button
             * @param {*} oEvent 
             */
            onDropDownPress: function (oEvent) {
                var prodcount = 0, prodDescCount = 0;
                if (oEvent.getSource().getPressed()) {
                    this._popOver.openBy(oEvent.getSource());
                    var prodDetails = that.byId("prodInputPRD").getTokens();
                    var prodDescDetails = that.byId("prodDescInput").getTokens();
                    var prodDescDefault = that.oGModel.getProperty("/selectedProdDesc");
                    var prodDefault = that.oGModel.getProperty("/selectedProd");
                    var selectedID = that.byId("idVariantName").getText();
                    if (selectedID !== "Standard" && that.oGModel.getProperty("/saveBtn") !== "X") {
                        // if (locDetails === locDefault) {
                        //     if (prodDetails !== prodDefault) {
                        //         sap.ui.getCore().byId("idSave").setVisible(true);
                        //         sap.ui.getCore().byId("idSave").setType("Emphasized");
                        //     }
                        //     else {
                        //         sap.ui.getCore().byId("idSave").setVisible(false);
                        //     }
                        // } else {
                        //     sap.ui.getCore().byId("idSave").setVisible(true);
                        //     sap.ui.getCore().byId("idSave").setType("Emphasized");
                        // }
                        if (prodDetails.length === prodDefault.length && prodDescDetails.length === prodDescDefault.length) {
                            for (var i = 0; i < prodDetails.length; i++) {
                                for (var k = 0; k < prodDefault.length; k++) {
                                    if (prodDetails[i].getText() === prodDefault[k].getText()) {
                                        prodcount++;
                                        break;
                                    }
                                }
                            }
                            for (var i = 0; i < prodDescDetails.length; i++) {
                                for (var k = 0; k < prodDescDefault.length; k++) {
                                    if (prodDescDetails[i].getText() === prodDescDefault[k].getText()) {
                                        prodDescCount++;
                                        break;
                                    }
                                }
                            }
                            if (prodcount !== prodDetails.length || prodDescCount !== prodDescDetails.length) {
                                sap.ui.getCore().byId("idSavePRD").setVisible(true);
                                sap.ui.getCore().byId("idSavePRD").setType("Emphasized");

                            }
                            else {
                                sap.ui.getCore().byId("idSavePRD").setVisible(false);
                            }
                        }
                        else {
                            sap.ui.getCore().byId("idSavePRD").setVisible(true);
                            sap.ui.getCore().byId("idSavePRD").setType("Emphasized");
                        }
                    }
                }
                else {
                    this._popOver.close();
                }
            },
            /**
            * Opening the NameVariant fragment on press of "SaveAs" in popover fragment
            */
            onVariantSave: function () {
                that.byId("idDropDown").setPressed(false);
                that._popOver.close();
                that._nameFragment.open();
                sap.ui.getCore().byId("idInputPRD").setValue();
                sap.ui.getCore().byId("idInputPRD").setValueState("None");
                sap.ui.getCore().byId("idSaveBtnPRD").setEnabled(true);
            },
            /**
             * Closing the namevariant fragment
             */
            onSaveClose: function () {
                that._nameFragment.close();
            },
            /**
            * Creating a new VIEW on press of save in NameVariant fragment
            * @param {*} oEvent 
            */
            onCreate: function (oEvent) {
                // sap.ui.core.BusyIndicator.show();
                var array = [];
                var details = {};

                var sProduct = that.byId("prodInputPRD").getTokens();
                var Field1 = that.byId("ProdPRD").getText();
                var sProdType = that.byId("prodTypePRD").getSelectedKey();
                var Field2 = that.byId("PtypePRD").getText();
                var varName = oEvent.getParameters().name;
                var sDefault = oEvent.getParameters().def;
                var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
                if (!sProduct && sProdType.length === 0) {
                    sap.ui.core.BusyIndicator.hide();
                    return MessageToast.show("No values selected in filters ,Demand Location & Customer Group")
                }

                if (varName) {
                    if (sDefault && that.oGModel.getProperty("/defaultDetails").length > 0) {
                        var defaultChecked = "Y";
                        this.getOwnerComponent().getModel("BModel").callFunction("/updateVariant", {
                            method: "GET",
                            urlParameters: {
                                VARDATA: JSON.stringify(that.oGModel.getProperty("/defaultDetails"))
                            },
                            success: function (oData) {
                            },
                            error: function (error) {
                                MessageToast.show("Failed to create variant");
                            },
                        });

                    }
                    else if (sDefault && that.oGModel.getProperty("/defaultDetails").length === 0) {
                        var defaultChecked = "Y";
                    }
                    else {
                        var defaultChecked = "N";
                    }
                    if (oEvent.getParameters().public) {
                        var Scope = "Public";
                    }
                    else {
                        var Scope = "Private";
                    }

                    if (sProduct) {
                        for (var s = 0; s < sProduct.length; s++) {
                            details = {
                                Field: Field1,
                                FieldCenter: sProduct[s].getKey(),
                                Value: sProduct[s].getText(),
                                Default: defaultChecked
                            }
                            array.push(details);
                        }
                    }
                    if (sProdType) {
                        details = {
                            Field: Field2,
                            FieldCenter: (1).toString(),
                            Value: sProdType,
                            Default: defaultChecked
                        }
                        array.push(details);
                    }

                    if (!oEvent.getParameters().overwrite) {
                        for (var j = 0; j < array.length; j++) {
                            array[j].IDNAME = varName;
                            array[j].App_Name = appName;
                            array[j].SCOPE = Scope;
                        }
                        var flag = "X";
                    }
                    else {
                        var flag = "E";
                        for (var j = 0; j < array.length; j++) {
                            array[j].ID = oEvent.getParameters().key;
                            array[j].IDNAME = varName;
                            array[j].App_Name = appName;
                            array[j].SCOPE = Scope;
                        }
                    }
                    //    console.log(JSON.stringify(array));
                    this.getOwnerComponent().getModel("BModel").callFunction("/createVariant", {
                        method: "GET",
                        urlParameters: {
                            Flag: flag,
                            USER: (that.oGModel.getProperty("/UserId")),
                            VARDATA: JSON.stringify(array)
                        },
                        success: function (oData) {
                            that.oGModel.setProperty("/newVariant", oData.results);
                            that.oGModel.setProperty("/newVaraintFlag", "X");
                            that.byId("idMatList123PRD").setModified(false);
                            that.onAfterRendering();
                        },
                        error: function (error) {
                            sap.ui.core.BusyIndicator.hide();
                            MessageToast.show("Failed to create variant");
                        },
                    });
                }
                else {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Please fill View Name");
                }
            },
            /**On press of save in manage fragment */
            onManage: function (oEvent) {
                sap.ui.core.BusyIndicator.show();
                var oDelted = {}, deletedArray = [], count = 0;
                var totalVariantData = that.oGModel.getProperty("/VariantData");
                var selected = oEvent.getParameters();
                var variantUser = this.getUser();
                // var variantUser = "pradeepkumardaka@sbpcorp.in";
                if (selected.def) {
                    totalVariantData.filter(item1 => {
                        if (JSON.parse(selected.def) === item1.VARIANTID && item1.USER !== variantUser) {
                            count++
                        }
                    })
                }
                if (count > 0) {
                    sap.ui.core.BusyIndicator.hide();
                    that.viewDetails.setData({
                        items12: that.varianNames
                    });
                    that.byId("idMatList123PRD").setModel(that.viewDetails);
                    that.byId("idMatList123PRD").setDefaultKey(that.UniqueDefKey);
                    return MessageToast.show("Variant doesn't belong to logged in user. Cannot make changes to this Variant");
                }
                //Delete the selected variant names
                if (selected.deleted) {
                    selected.deleted.forEach(item1 => {
                        totalVariantData.forEach(item2 => {
                            if (JSON.parse(item1) === item2.VARIANTID) {
                                oDelted = {
                                    ID: item2.VARIANTID,
                                    NAME: item2.VARIANTNAME
                                };
                                deletedArray.push(oDelted);
                            }
                        })
                    });
                    if (deletedArray.length > 0) {
                        that.deleteVariant(deletedArray)
                    }
                }
                //Updating the default variants
                if (selected.def) {
                    //If selected default is not standard
                    if (JSON.parse(selected.def) !== 0) {
                        //Update the existing default to a new default
                        var defaultVariant = totalVariantData.filter(item => item.DEFAULT === "Y");
                        if (defaultVariant.length > 0) {
                            defaultVariant[0].DEFAULT = "N";
                            that.getView().getModel("BModel").callFunction("/updateVariant", {
                                method: "GET",
                                urlParameters: {
                                    VARDATA: JSON.stringify(defaultVariant)
                                },
                                success: function (oData) {
                                    var newDefault = totalVariantData.filter(item => item.VARIANTID === JSON.parse(selected.def));
                                    newDefault[0].DEFAULT = "Y";
                                    that.getView().getModel("BModel").callFunction("/updateVariant", {
                                        method: "GET",
                                        urlParameters: {
                                            VARDATA: JSON.stringify(newDefault)
                                        },
                                        success: function (oData) {
                                            that.onAfterRendering();
                                            // sap.ui.core.BusyIndicator.hide();
                                        },
                                        error: function (error) {
                                            MessageToast.show("Failed to update variant");
                                        },
                                    });
                                },
                                error: function (error) {
                                    sap.ui.core.BusyIndicator.hide();
                                    MessageToast.show("Failed to update variant");
                                },
                            });

                        }
                        else {
                            var selectedVariant = totalVariantData.filter(item => item.VARIANTID === JSON.parse(selected.def));
                            selectedVariant[0].DEFAULT = "Y";
                            that.getView().getModel("BModel").callFunction("/updateVariant", {
                                method: "GET",
                                urlParameters: {
                                    VARDATA: JSON.stringify(selectedVariant)
                                },
                                success: function (oData) {
                                    that.onAfterRendering();
                                    // sap.ui.core.BusyIndicator.hide();
                                },
                                error: function (error) {
                                    sap.ui.core.BusyIndicator.hide();
                                    MessageToast.show("Failed to update variant");
                                },
                            });
                        }
                    }
                    //If selected default is standard then remove the existing default variant
                    else {
                        var defaultItem = totalVariantData.filter(item => item.DEFAULT === "Y");
                        defaultItem[0].DEFAULT = "N";
                        that.getView().getModel("BModel").callFunction("/updateVariant", {
                            method: "GET",
                            urlParameters: {
                                VARDATA: JSON.stringify(defaultItem)
                            },
                            success: function (oData) {
                                that.onAfterRendering();
                                // sap.ui.core.BusyIndicator.hide();
                            },
                            error: function (error) {
                                sap.ui.core.BusyIndicator.hide();
                                MessageToast.show("Failed to update variant");
                            },
                        });
                    }
                } else {
                    that.onAfterRendering();
                }
                sap.ui.core.BusyIndicator.hide();
            },
            deleteVariant: function (oEvent) {
                var deletedItems = JSON.stringify(oEvent);
                that.getView().getModel("BModel").callFunction("/createVariant", {
                    method: "GET",
                    urlParameters: {
                        Flag: "D",
                        USER: that.oGModel.getProperty("/UserId"),
                        VARDATA: deletedItems
                    },
                    success: function (oData) {
                        that.deletedArray = [];

                    },
                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("Failed to delete variant");
                    },
                });
            },
            /**
             * Closing the VariantNames fragment
             */

            /**
            * Save the current view if any changes in the existing properties.
            */
            onSave: function () {
                var updatedDetails = {};
                var updatedArray = [];
                var selectedItem = sap.ui.getCore().byId("idMatListPRD");
                if (selectedItem.getSelectedItem() !== null) {
                    var Default = selectedItem.getSelectedItem().getBindingContext().getObject().DEFAULT;
                    var VariantId = selectedItem.getSelectedItem().getBindingContext().getObject().VARIANTID;
                    var VariantName = selectedItem.getSelectedItem().getBindingContext().getObject().VARIANTNAME;
                    // var Scope = selectedItem.getSelectedItem().getBindingContext().getObject().SCOPE;

                } else {
                    var defaulDetails1 = that.oGModel.getProperty("/defaultDetails");
                    var VariantId = defaulDetails1[0].VARIANTID;
                    var VariantName = defaulDetails1[0].VARIANTNAME;
                    // var Scope = defaulDetails1[0].SCOPE;
                    var Default = "Y";
                    // that.oGModel.setProperty("/defFromFunc","");

                }

                var sProd = that.byId("prodInputPRD").getTokens();
                var sProdDesc = that.byId("prodDescInput").getTokens();
                var Field1 = that.byId("prodInputPRD").getParent().getItems()[0].getText();
                var Field2 = that.byId("prodDescInput").getParent().getItems()[0].getText();
                if (VariantName) {
                    for (var s = 0; s < sProd.length; s++) {
                        updatedDetails = {
                            Field: Field1,
                            FieldCenter: (s + 1).toString(),
                            Value: sProd[s].getText(),
                            Default: Default
                        }
                        updatedArray.push(updatedDetails);
                    }
                    for (var k = 0; k < sProdDesc.length; k++) {
                        updatedDetails = {
                            Field: Field2,
                            FieldCenter: (k + 1).toString(),
                            Value: sProdDesc[k].getText(),
                            Default: Default
                        }
                        updatedArray.push(updatedDetails);
                    }

                    for (var j = 0; j < updatedArray.length; j++) {
                        updatedArray[j].ID = VariantId;
                        updatedArray[j].IDNAME = VariantName;
                        updatedArray[j].App_Name = "All Products"
                    }


                    this.getView().getModel("BModel").callFunction("/createVariant", {
                        method: "GET",
                        urlParameters: {
                            Flag: "E",
                            VARDATA: JSON.stringify(updatedArray)
                        },
                        success: function (oData) {
                            // MessageToast.show(oData.createVariant);
                            that.oGModel.setProperty("/newVariant", oData.results);
                            that.oGModel.setProperty("/newVaraintFlag", "X");
                            that.onAfterRendering();
                            that._popOver.close();
                            that.byId("idDropDown").setPressed(false);
                        },
                        error: function (error) {

                            MessageToast.show("Failed to update variant");
                        },
                    });
                } else {
                    MessageToast.show("Please fill View Name");
                }
            },
            /**
            * Checking if view name already exists
            * @param {*} oEvent 
            */
            checkName: function (oEvent) {
                var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue");
                var uniqueNames = that.oGModel.getProperty("/viewNames");
                for (var i = 0; i < uniqueNames.length; i++) {
                    if (sQuery === uniqueNames[i].VARIANTNAME) {
                        sap.ui.getCore().byId("idInputPRD").setValueState("Error");
                        break;
                    } else {
                        sap.ui.getCore().byId("idInputPRD").setValueState("None");
                        sap.ui.getCore().byId("idSaveBtnPRD").setEnabled(true);
                    }
                }
                if (sap.ui.getCore().byId("idInputPRD").getValueState() === "Error") {
                    sap.ui.getCore().byId("idSaveBtnPRD").setEnabled(false);
                }
            },
            onNavPress: function () {
                if (sap.ushell && sap.ushell.Container && sap.ushell.Container.getService) {
                    var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                    // sap.ushell.Container.getServiceAsync("UserInfo").then(function(UserInfo){
                    //   return UserInfo;
                    // });
                    // generate the Hash to display 
                    var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                        target: {
                            semanticObject: "VCPDocument",
                            action: "Display"
                        }
                    })) || "";
                    var oStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
                    oStorage.put("nodeId", 56);
                    //Generate a  URL for the second application
                    var url = window.location.href.split('#')[0] + hash;
                    //Navigate to second app
                    sap.m.URLHelper.redirect(url, true);
                }
            },
            /**
             * 
             */
            onResetPress: function () {
                that.byId("prodInputPRD").removeAllTokens();
                var ItemsLength = sap.ui.getCore().byId("prodSlctListAPPRD").getItems();
                this._valueHelpDialogProd.destroy();
                that._valueHelpDialogProd = "";
                sap.ui.core.BusyIndicator.show();

                if (!this._valueHelpDialogProd) {
                    this._valueHelpDialogProd = sap.ui.xmlfragment(
                        "vcpapp.vcpallproducts.view.ProdDialog",
                        this
                    );
                    this.getView().addDependent(this._valueHelpDialogProd);
                }
                this.oProdList = this._oCore.byId(
                    this._valueHelpDialogProd.getId() + "-list"
                );
                let aProds = removeDuplicate(that.data, 'PRODUCT_ID');
                that.prodModel = new JSONModel();
                that.prodModel.setData({
                    results: aProds,
                });
                function removeDuplicate(array, key) {
                    var check = new Set();
                    return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                }
               sap.ui.getCore().byId("prodSlctListAPPRD").setModel(that.prodModel);
                that.oList.setModel(that.prodModel)
                that.byId("prodTypePRD").setSelectedKey("All");
                that.byId("idSearchPRD").setValue();
                that.filteredArray = [];
                that.aFilters = [];
                sap.ui.core.BusyIndicator.hide();
                // that.onGetData();

            },
            saveDefaultVariant: function () {
                var array = [];
                var details = {};

                var sProduct = that.byId("prodInputPRD").getTokens();
                var Field1 = that.byId("ProdPRD").getText();
                var sProdType = that.byId("prodTypePRD").getSelectedKey();
                var Field2 = that.byId("PtypePRD").getText();
                if (!sProduct && sProdType.length === 0) {
                    sap.ui.core.BusyIndicator.hide();
                    return MessageToast.show("No values selected in filters Demand Location & Customer Group")
                }
                if (sProduct) {
                    for (var s = 0; s < sProduct.length; s++) {
                        details = {
                            Field: Field1,
                            FieldCenter: sProduct[s].getKey(),
                            Value: sProduct[s].getText()
                        }
                        array.push(details);
                    }
                }
                if (sProdType) {
                    details = {
                        Field: Field2,
                        FieldCenter: (1).toString(),
                        Value: sProdType
                    }
                    array.push(details);
                }
                for (var j = 0; j < array.length; j++) {
                    array[j].IDNAME = "defaultMulti";
                    array[j].App_Name = "DefaultMulti";
                    array[j].SCOPE = "Global";
                }
                this.getOwnerComponent().getModel("BModel").callFunction("/createVariant", {
                    method: "GET",
                    urlParameters: {
                        Flag: "N",
                        USER: (that.oGModel.getProperty("/UserId")),
                        VARDATA: JSON.stringify(array)
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                    },
                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("Failed to create default");
                    },
                });
            },
            onUpdateCount: function () {
                let oTable = that.byId("prodListPRD");
                let oBinding = oTable.getBinding("rows");
                let iTotalItems = oBinding.getLength();
                let oViewModel = this.getView().getModel("viewModel");
                if (!oViewModel) {
                    oViewModel = new sap.ui.model.json.JSONModel({
                        tableCount: "(0)"
                    });
                    this.getView().setModel(oViewModel, "viewModel");
                }
                oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
            },
            onSettings: function (oEvent) {

                that.settingsDialog.open();
                var aColumns = that.byId("prodListPRD").getColumns();

                var aVisFields = [];


                var aFieldNames = [
                    {
                        "name": "Product"
                    },
                    {
                        "name": "Product Description"
                    },
                    {
                        "name": "Product Family"
                    },
                    {
                        "name": "Product Group"
                    },
                    {
                        "name": "Product Mid Range"
                    },
                    {
                        "name": "Product Model"
                    },
                    {
                        "name": "Product Series"
                    },
                    {
                        "name": "Product Type"
                    }
                ]


                for (var i = 0; i < aColumns.length; i++) {
                    if (aColumns[i].mProperties.visible == true) {

                        aVisFields.push(aColumns[i].getLabel().getText())

                    }
                }
                aFieldNames.forEach(function (e) {
                    if (aVisFields.includes(e.name)) {
                        e["select"] = true
                    } else {
                        e["select"] = false
                    }
                });


                var oModel = new sap.ui.model.json.JSONModel({
                    items: aFieldNames
                });

                sap.ui.getCore().byId("idListCG").setModel(oModel);
            },

            onOk: function () {
                var selKey = sap.ui.getCore().byId("idIconTabCG").getSelectedKey();

                if (selKey == "Columns") {
                    var aSelected = sap.ui.getCore().byId("idListCG").getSelectedItems();
                    var aColumns = that.byId("prodListPRD").getColumns();

                    var aCommonValues = [];
                    for (var i = 0; i < aSelected.length; i++) {
                        aCommonValues.push(aSelected[i].mProperties.title)
                    }

                    aColumns.forEach(function (oColumn) {
                        var oLabel = oColumn.getLabel();

                        if (oLabel && aCommonValues.includes(oLabel.getText())) {
                            oColumn.setVisible(true);
                        } else {
                            oColumn.setVisible(false);
                        }
                    });
                    that.onCancel();
                }
                if (selKey == "Sort") {
                    that.selSortOrder = sap.ui.getCore().byId("idSortOrdListCG").getSelectedItem().mProperties.title;
                    that.selSortBy = sap.ui.getCore().byId("idSortByListCG").getSelectedItem().mProperties.title;
                    that._sortTable();
                }
            },
            _sortTable: function (bDescending) {

                if (that.selSortBy == "Product") {
                    that.colName = "PRODUCT_ID";
                }
                if (that.selSortBy == "Product Description") {
                    that.colName = "PROD_DESC";
                }
                if (that.selSortBy == "Product Family") {
                    that.colName = "PROD_FAMILY";
                }
                if (that.selSortBy == "Product Group") {
                    that.colName = "PROD_GROUP";
                }
                if (that.selSortBy == "Product Mid Range") {
                    that.colName = "PROD_MDLRANGE";
                }
                if (that.selSortBy == "Product Model") {
                    that.colName = "PROD_MODEL";
                }
                if (that.selSortBy == "Product Series") {
                    that.colName = "PROD_SERIES";
                }
                if (that.selSortBy == "Product Type") {
                    that.colName = "PROD_TYPE";
                }

                if (that.selSortOrder == "Ascending") {
                    var bDescending = false;
                }
                if (that.selSortOrder == "Descending") {
                    var bDescending = true;
                }
                var oTable = this.getView().byId("prodListPRD");
                var oBinding = oTable.getBinding("rows");

                var sSortField = that.colName;

                if (oBinding) {
                    oBinding.sort(new sap.ui.model.Sorter(sSortField, bDescending));
                }

                this.settingsDialog.close();
            },
            onCancel: function () {
                if (that.settingsDialog) {
                    that.settingsDialog.close();
                }

            },
            onKmatProductPress: function (oEvent) {
                var oEv = oEvent.getSource().getBindingContext().getObject();
                var product = oEv.PRODUCT_ID
                that.getOwnerComponent().getModel("BModel").read("/getProducts", {
                    urlParameters: {
                        "$search": product
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        that.oProd = oData.results;
                        that.newmodel =  that.getOwnerComponent().getModel("newmodel");
                        that.newmodel.setProperty("/RESERVE_FIELD1", that.oProd[0].RESERVE_FIELD1);
                        that.newmodel.setProperty("/RESERVE_FIELD2", that.oProd[0].RESERVE_FIELD2);
                        that.newmodel.setProperty("/RESERVE_FIELD3", that.oProd[0].RESERVE_FIELD3);
                        that.newmodel.setProperty("/RESERVE_FIELD4", that.oProd[0].RESERVE_FIELD4);
                        that.newmodel.setProperty("/RESERVE_FIELD5", that.oProd[0].RESERVE_FIELD5);
                            // that._oKmatDialog.setModel(new sap.ui.model.json.JSONModel(oData), "oGModel");
                            that.KmatDialog.setModel(
    that.getOwnerComponent().getModel("newmodel"),
    "newmodel"
);
                        that.KmatDialog.open();
                    },
                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("error");
                    },
                });

            },
            onCloseKmatDialog: function () {
                that.KmatDialog.close();
            }

        });
    });

