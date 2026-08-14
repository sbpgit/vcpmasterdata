sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Token",
    "sap/m/MultiInput",
    "sap/ui/core/Fragment",
    "sap/m/MenuItem",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library",
    "sap/m/SelectDialog",
    "../model/formatter1",
    "sap/m/MessageToast"
], (Controller, JSONModel, Filter, FilterOperator, Token, MultiInput, Fragment, MenuItem, Spreadsheet, library, SelectDialog, formatter1, MessageToast) => {
    "use strict";
    var that;
    return Controller.extend("vcpapp.assemblycomponents.controller.Home", {
        formatter: formatter1,
        onInit() {
            that = this;
            that.oGModel = that.getOwnerComponent().getModel("oGModel");
            that.oModel = that.getOwnerComponent().getModel("BModel");

            that.oLoc = that.byId("locInputASCM");
            that.oProd = that.byId("AssemInputASCM");
            that.oComp = that.byId("CompInputASCM");


            this._oCore = sap.ui.getCore();
            if (!this._valueHelpDialogLoc) {
                this._valueHelpDialogLoc = sap.ui.xmlfragment(
                    "vcpapp.assemblycomponents.view.LocationDialog",
                    this
                );
                this.getView().addDependent(this._valueHelpDialogLoc);
            }
            if (!this._valueHelpDialogProd) {
                this._valueHelpDialogProd = sap.ui.xmlfragment(
                    "vcpapp.assemblycomponents.view.ProductDialog",
                    this
                );
                this.getView().addDependent(this._valueHelpDialogProd);
            }
            if (!this._valueHelpDialogComp) {
                this._valueHelpDialogComp = sap.ui.xmlfragment(
                    "vcpapp.assemblycomponents.view.ComponentDialog",
                    this
                );
                this.getView().addDependent(this._valueHelpDialogProd);
            }
            if (!this.settingsDialog) {
                this.settingsDialog = sap.ui.xmlfragment(
                    "vcpapp.assemblycomponents.view.settings", this);
                this.getView().addDependent(this.settingsDialog);
            }
            if (!this.exportDialog) {
                this.exportDialog = sap.ui.xmlfragment(
                    "vcpapp.assemblycomponents.view.exportFrag", this);
                this.getView().addDependent(this.exportDialog);
            }
            var oSettingsModel = new sap.ui.model.json.JSONModel({
                items: [
                    { name: "Location/Desc", key: "LOCATION_ID", select: true },
                    { name: "Assembly/Desc", key: "ASSEMBLY", select: true },
                    { name: "Component/Desc", key: "COMPONENT", select: true },
                    { name: "Component Type", key: "COMP_TYPE", select: true },
                    { name: "Component Quantity", key: "COMP_QTY", select: false },
                    { name: "Valid From", key: "VALID_FROM", select: true },
                    { name: "Valid To", key: "VALID_TO", select: true }
                ],
                sortItems: [
                    { name: "Location", key: "LOCATION_ID" },
                    { name: "Assembly", key: "ASSEMBLY" },
                    { name: "Valid From", key: "VALID_FROM" },
                    { name: "Valid To", key: "VALID_TO" }
                ]
            });
            this.getView().setModel(oSettingsModel, "settings");
            this.calculateDynamicRowCount();
            window.addEventListener("resize", this.calculateDynamicRowCount.bind(this));

        },
        formatDateYMD: function (sDate) {
            if (!sDate) return "";
            const d = new Date(sDate);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
        },
        calculateDynamicRowCount: function () {
            const oTable = this.getView().byId("reviewTableASCM");

            if (!oTable) return;
            const HEADER_HEIGHT = 280;
            const ROW_HEIGHT = 38;

            const screenHeight = window.innerHeight;
            const availableHeight = screenHeight - HEADER_HEIGHT;

            const rowCount = Math.floor(availableHeight / ROW_HEIGHT);

            oTable.setVisibleRowCount(rowCount);
        },
        //   onAfterRendering:function(){
        //             that.oLocList = sap.ui.getCore().byId("LocSlctListASCM");
        //             that.oProdList = sap.ui.getCore().byId("prodSlctListASCM");
        //             that.oCompList =sap.ui.getCore().byId("compSlctListASCM");
        //             that.oLoc = this.byId("locInputASCM");
        //             that.oProd = this.byId("AssemInputASCM");
        //             that.oComp = this.byId("CompInputASCM");

        //             sap.ui.core.BusyIndicator.show(0);
        //             that.oModel.read("/getAsmbCompDesc", {
        //                 success: function (oData) {
        //                     sap.ui.core.BusyIndicator.hide();
        //                     that.data = oData.results;
        //                     that.oGModel.setProperty("/locationProductData", oData.results);
        //                     var oDateFormat = sap.ui.core.format.DateFormat.getInstance({
        //                          pattern: "EEE, MMM dd, yyyy"
        //                     });

        //                     // Map through the results and format VALID_FROM and VALID_TO
        //                     oData.results.forEach(function(e) {
        //                         if (e.VALID_FROM) {
        //                             e.VALID_FROM = oDateFormat.format(new Date(e.VALID_FROM));
        //                         }
        //                         if (e.VALID_TO) {
        //                             e.VALID_TO = oDateFormat.format(new Date(e.VALID_TO));
        //                         }
        //                     });
        //                     // var date = oData.results.map(function(e){
        //                     //  e.VALID_FROM.toDateString() && e.VALID_TO.toDateString()
        //                     //  var sDate=[];
        //                     //  return date.push(sDate);

        //                     // });

        //                     that.oTable = that.byId("reviewTableASCM");
        //                     var oTableModel = new JSONModel();
        //                     oTableModel.setData({
        //                         results: oData.results,
        //                     });
        //                     that.oTable.setModel(oTableModel);
        //                     let alocs = that.removeDuplicate(oData.results, 'LOCATION_ID');
        //                     var locationMOdel = new JSONModel();
        //                     locationMOdel.setData({
        //                         results: alocs,
        //                     });

        //                     if (that.oLocList) {
        //                         that.oLocList.setModel(locationMOdel);
        //                     }
        //                     let aProds = that.removeDuplicate(oData.results, 'ASSEMBLY');
        //                     var productMOdel = new JSONModel();
        //                     productMOdel.setData({
        //                         results: aProds,
        //                     });

        //                     if (that.oProdList) {
        //                         that.oProdList.setModel(productMOdel);
        //                     }
        //                     let aComp = that.removeDuplicate(oData.results, 'COMPONENT');
        //                     var componentMOdel = new JSONModel();
        //                     componentMOdel.setData({
        //                         results: aComp,
        //                     });

        //                     if (that.oCompList) {
        //                         that.oCompList.setModel(componentMOdel);
        //                     }


        //                 },
        //                 error: function (error) {
        //                     sap.ui.core.BusyIndicator.hide();
        //                     MessageToast.show("error");
        //                 },
        //             });

        //         },
        removeDuplicate: function (array, key) {
            var check = new Set();
            return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
        },
        getUser: function () {
            var vUser;
            if (!sap.ushell) {
                vUser = "";
            }
            else if (sap.ushell.Container) {
                let email = sap.ushell.Container.getService("UserInfo").getUser().getEmail();
                vUser = (email) ? email : "";
            }
            if(!vUser){
                vUser='null';
            }
            return vUser;
        },
        handleValueHelp: function (oEvent) {
            var sId = oEvent.getSource().getId();

            if (sId.includes("locInputASCM")) {
                // this.oLocList.removeSelections();

                // Set selections based on current tokens
                var aTokens = this.oLoc.getTokens();
                var aItems = this.oLocList.getItems();

                if (aTokens.length > 0 && aItems.length > 0) {
                    aTokens.forEach(function (oToken) {
                        var sKey = oToken.getText();

                        for (var i = 0; i < aItems.length; i++) {
                            if (aItems[i].getTitle() === sKey) {
                                aItems[i].setSelected(true);
                                break;
                            }
                        }
                    }.bind(this));
                }

                this._valueHelpDialogLoc.open();
            } else if (sId.includes("AssemInputASCM")) {
                // this.oProdList.removeSelections();

                // Set selections based on current tokens
                var aTokens = this.oProd.getTokens();
                var aItems = this.oProdList.getItems();

                if (aTokens.length > 0 && aItems.length > 0) {
                    aTokens.forEach(function (oToken) {
                        var sKey = oToken.getText();

                        for (var i = 0; i < aItems.length; i++) {
                            if (aItems[i].getTitle() === sKey) {
                                aItems[i].setSelected(true);
                                break;
                            }
                        }
                    }.bind(this));
                }

                this._valueHelpDialogProd.open();
            }
            else if (sId.includes("CompInputASCM")) {
                // this.oProdList.removeSelections();

                // Set selections based on current tokens
                var aTokens = this.oComp.getTokens();
                var aItems = this.oCompList.getItems();

                if (aTokens.length > 0 && aItems.length > 0) {
                    aTokens.forEach(function (oToken) {
                        var sKey = oToken.getText();

                        for (var i = 0; i < aItems.length; i++) {
                            if (aItems[i].getTitle() === sKey) {
                                aItems[i].setSelected(true);
                                break;
                            }
                        }
                    }.bind(this));
                }

                this._valueHelpDialogComp.open();
            }
        },
        handleSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("value");
            var oList = oEvent.getSource();
            var oBinding = oList.getBinding("items");

            if (!oBinding) {
                return;
            }

            var aFilters = [];

            if (sQuery && sQuery.length > 0) {
                if (oList.getId() === "LocSlctListASCM") {
                    aFilters.push(new Filter("LOCATION_ID", FilterOperator.Contains, sQuery));
                    aFilters.push(new Filter("LOCATION_DESC", FilterOperator.Contains, sQuery));
                } else if (oList.getId() === "prodSlctListASCM") {
                    aFilters.push(new Filter("ASSEMBLY", FilterOperator.Contains, sQuery));
                    aFilters.push(new Filter("ASMB_DESC", FilterOperator.Contains, sQuery));
                } else if (oList.getId() === "compSlctListASCM") {
                    aFilters.push(new Filter("COMPONENT", FilterOperator.Contains, sQuery));
                    aFilters.push(new Filter("COMP_DESC", FilterOperator.Contains, sQuery));
                }
            }

            oBinding.filter(aFilters);
        },
        handleSelection: function (oEvent) {
            var oTokenLoc = {}, newToken = [];
            var oList = oEvent.getSource();
            var aSelectedItems = oEvent.getParameter("selectedItems");
            var oMultiInput;

            // Determine which input to use
            if (oList.getId().includes("LocSlctListASCM")) {
                oMultiInput = that.oLoc;
            } else if (oList.getId().includes("prodSlctListASCM")) {
                oMultiInput = that.oProd;
            } else if (oList.getId().includes("compSlctListASCM")) {
                oMultiInput = that.oComp;
            }

            if (!oMultiInput) {
                return;
            }

            // Remove existing tokens
            oMultiInput.removeAllTokens();

            // Add new tokens
            if (aSelectedItems && aSelectedItems.length > 0) {
                aSelectedItems.forEach(function (oItem) {
                    var sTitle = oItem.getTitle();
                    var sDesc = oItem.getDescription ? oItem.getDescription() : "";

                    oMultiInput.addToken(new sap.m.Token({
                        key: sDesc,
                        text: sTitle,
                        editable: false
                    }));
                    if (oList.getId() === "LocSlctListASCM") {
                        oTokenLoc = {
                            FIELD: "Location",
                            VALUE: oItem.getTitle(),
                        }
                        newToken.push(oTokenLoc)
                    } else if (oList.getId() == "prodSlctListASCM") {
                        oTokenLoc = {
                            FIELD: "Assembly",
                            VALUE: oItem.getTitle()
                        }
                        newToken.push(oTokenLoc)
                    } else if (oList.getId() == "compSlctListASCM") {
                        oTokenLoc = {
                            FIELD: "Component",
                            VALUE: oItem.getTitle()
                        }
                        newToken.push(oTokenLoc)
                    }
                });
            }
            if (oList.getId() === "LocSlctListASCM") {
                sap.ui.getCore().byId("LocSlctListASCM").getBinding("items").filter([]);
                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123ASCM").setModified(true);
                // }
            } else if (oList.getId() == "prodSlctListASCM") {
                sap.ui.getCore().byId("prodSlctListASCM").getBinding("items").filter([]);
                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123ASCM").setModified(true);
                // }
            } else if (oList.getId() == "compSlctListASCM") {
                sap.ui.getCore().byId("compSlctListASCM").getBinding("items").filter([]);
                newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
                // if (that.finaloTokens.length > 0) {
                //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
                // }
                // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                //     that.byId("idMatList123ASCM").setModified(true);
                // }
            }
        },
        onGo: function () {
            var aLocTokens = this.oLoc.getTokens();
            var aProdTokens = this.oProd.getTokens();
            var aCompTokens = this.oComp.getTokens();

            var aFilters = [];

            // Add Location filters
            if (aLocTokens.length > 0) {
                var aLocFilters = aLocTokens.map(function (oToken) {
                    return new Filter("LOCATION_ID", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter(aLocFilters, false)); // false means OR condition
            }

            // Add Assembly filters
            if (aProdTokens.length > 0) {
                var aProdFilters = aProdTokens.map(function (oToken) {
                    return new Filter("ASSEMBLY", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter(aProdFilters, false));
            }

            // Add Component filters
            if (aCompTokens.length > 0) {
                var aCompFilters = aCompTokens.map(function (oToken) {
                    return new Filter("COMPONENT", FilterOperator.EQ, oToken.getText());
                });
                aFilters.push(new Filter(aCompFilters, false));
            }

            // Get the table binding and apply filters
            var oTable = this.byId("reviewTableASCM");
            // var oBinding = oTable.getBinding("items");
            var oBinding = oTable.getBinding("rows");

            if (oBinding) {
                oBinding.filter(aFilters);
            }
            // that.onReviewsLoaded()

            // if(aLocTokens.length > 0 || aProdTokens.length > 0 || aCompTokens.length > 0){
            //     that.saveDefaultVariant();
            // }
        },
        onReset: function () {

            if (that.oLoc) {
                that.oLoc.removeAllTokens();
            }

            if (that.oProd) {
                that.oProd.removeAllTokens();
            }
            if (that.oComp) {
                that.oComp.removeAllTokens();
            }


            // var oBinding = that.oTable.getBinding("items");
            var oBinding = oTable.getBinding("rows");


            if (oBinding) {
                oBinding.filter([]);
            }
        },
        onItemPress: function () {
            // var oItem = oEvent.getSource();
            let oTable = that.byId("reviewTableASCM");
            let iIndex = oTable.getSelectedIndex();
            let oContext = oTable.getContextByIndex(iIndex);
            // var oContext = oItem.getBindingContext();
            var oData = oContext.getObject();
            // Navigate to detail page
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("Details", {
                location: oData.LOCATION_ID,
                locationDesc: oData.LOCATION_DESC,
                assembly: oData.ASSEMBLY,
                assemblyDesc: oData.ASMB_DESC,
                component: oData.COMPONENT,
                compType: oData.COMP_TYPE,
                compDesc: oData.COMP_DESC,
                compQty: oData.COMP_QTY,
                validFrom: oData.VALID_FROM,
                validTo: oData.VALID_TO
            });
        },
        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue").toLowerCase();
            var oTable = this.byId("reviewTableASCM");
            // var oBinding = oTable.getBinding("items");
            var oBinding = oTable.getBinding("rows");
            var aFilters = [];
            if (sQuery && sQuery.length > 0) {
                aFilters.push(
                    new Filter({
                        filters: [
                            new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
                            new Filter("ASSEMBLY", FilterOperator.Contains, sQuery),
                            new Filter("COMPONENT", FilterOperator.Contains, sQuery)
                        ],
                        and: false
                    })
                );
            }

            oBinding.filter(aFilters);

            //    that.onReviewsLoaded() 

        },
        getVariantData: function () {
            var ndData = [];
            var dData = [], uniqueName = [];
            that.uniqueName = [];
            sap.ui.core.BusyIndicator.show();
            var variantUser = this.getUser();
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
                        that.viewDetails = new JSONModel();
                        that.viewDetails.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.byId("idMatList123ASCM").setModel(that.viewDetails);
                        that.UniqueDefKey = uniqueName[0].VARIANTID;
                        that.byId("idMatList123ASCM").setDefaultKey(uniqueName[0].VARIANTID);
                        that.byId("idMatList123ASCM").setSelectedKey(uniqueName[0].VARIANTID);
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
                                that.byId("idMatList123ASCM").setDefaultKey((oData.results[i].VARIANTID));
                                that.byId("idMatList123ASCM").setSelectedKey((oData.results[i].VARIANTID))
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
                        that.variantModel = new JSONModel();
                        that.variantModel.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.oGModel.setProperty("/defaultDetails", defaultDetails);
                        that.byId("idMatList123ASCM").setModel(that.variantModel);
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatList123ASCM").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatList123ASCM").setSelectedKey((newVariant[0].VARIANTID))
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
                        that.viewDetails = new JSONModel();
                        that.viewDetails.setData({
                            items12: uniqueName
                        });
                        that.varianNames = uniqueName;
                        that.byId("idMatList123ASCM").setModel(that.viewDetails);
                        var Default = "Standard";
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatList123ASCM").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatList123ASCM").setSelectedKey((newVariant[0].VARIANTID))
                            that.oGModel.setProperty("/newVaraintFlag", "");
                        } else {
                            that.UniqueDefKey = uniqueName[0].VARIANTID;
                            that.byId("idMatList123ASCM").setDefaultKey((uniqueName[0].VARIANTID));
                            that.byId("idMatList123ASCM").setSelectedKey((uniqueName[0].VARIANTID));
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

        handleSelectPress: function (oEvent) {
            sap.ui.core.BusyIndicator.show();
            var oLoc = [], oAssem = [], oCompon = [], oTokens = {}, custToken = [];
            that.locProdFilters = [];
            that.finaloTokens = [];
            var oTableItems = that.oGModel.getProperty("/variantDetails");
            that.byId("idMatList123ASCM").setModified(false);
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");

            that.oGModel.setProperty("/setLocation", []);
            that.oGModel.setProperty("/setAssembly", []);
            that.oGModel.setProperty("/setComponent", []);
            that.oGModel.setProperty("/defaultLocation", []);
            that.oGModel.setProperty("/defaultAssembly", []);
            that.oGModel.setProperty("/defaultComponet", [])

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
                        if (oTableItems[i].FIELD == "Manufacturing Location") {
                            var oCustTemplate = new sap.m.Token({
                                key: oTableItems[i].FIELD_CENTER,
                                text: oTableItems[i].VALUE
                            });
                            oLoc.push(oCustTemplate);
                            oCustTemplate = {};
                            oTokens = {
                                FIELD: oTableItems[i].FIELD,
                                VALUE: oTableItems[i].FIELD_CENTER
                            }
                            that.finaloTokens.push(oTokens);
                            that.oGModel.setProperty("/defaultLocation", oLoc);

                        }
                        else if (oTableItems[i].FIELD == "Assembly") {
                            var oCustTemplate = new sap.m.Token({
                                key: oTableItems[i].FIELD_CENTER,
                                text: oTableItems[i].VALUE
                            });
                            oAssem.push(oCustTemplate);
                            oCustTemplate = {};
                            oTokens = {
                                FIELD: oTableItems[i].FIELD,
                                VALUE: oTableItems[i].FIELD_CENTER
                            }
                            that.finaloTokens.push(oTokens);
                            that.oGModel.setProperty("/defaultAssembly", oAssem);

                        }
                        else if (oTableItems[i].FIELD == "Component") {
                            var oCustTemplate = new sap.m.Token({
                                key: oTableItems[i].FIELD_CENTER,
                                text: oTableItems[i].VALUE
                            });
                            oCompon.push(oCustTemplate);
                            oCustTemplate = {};
                            oTokens = {
                                FIELD: oTableItems[i].FIELD,
                                VALUE: oTableItems[i].FIELD_CENTER
                            }
                            that.finaloTokens.push(oTokens);
                            that.oGModel.setProperty("/defaultComponet", oCompon);

                        }

                    }
                }

                that.oLoc.removeAllTokens();
                that.oProd.removeAllTokens();
                that.oComp.removeAllTokens();
                this._valueHelpDialogLoc
                    .getAggregation("_dialog")
                    .getContent()[1]
                    .removeSelections();
                this._valueHelpDialogProd
                    .getAggregation("_dialog")
                    .getContent()[1]
                    .removeSelections();
                this._valueHelpDialogComp
                    .getAggregation("_dialog")
                    .getContent()[1]
                    .removeSelections();


                if (oLoc.length > 0) {
                    oLoc.forEach(item => {
                        that.oLoc.addToken(new sap.m.Token({
                            key: item.getKey(),
                            text: item.getText(),
                            editable: false
                        })
                        )
                    })
                    that.oGModel.setProperty("/setLocation", oLoc);

                }
                if (oAssem.length > 0) {
                    oAssem.forEach(item => {
                        that.oProd.addToken(new sap.m.Token({
                            key: item.getKey(),
                            text: item.getText(),
                            editable: false
                        })
                        )
                    })
                    that.oGModel.setProperty("/setAssembly", oAssem);

                }
                if (oCompon.length > 0) {
                    oCompon.forEach(item => {
                        that.oComp.addToken(new sap.m.Token({
                            key: item.getKey(),
                            text: item.getText(),
                            editable: false
                        })
                        )
                    })
                    that.oGModel.setProperty("/setComponent", oCompon);

                }
                sap.ui.core.BusyIndicator.hide();
            }
            else {
                // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id=>id.APPLICATION_NAME == "DefaultMulti" && id.VARIANTNAME=="defaultMulti");   
                // if(!that.oGModel.getProperty("/fieldDetails")){
                //      sap.ui.core.BusyIndicator.hide();
                //     return;
                // } 
                // if(headerDetails.length>0){
                //     var oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id => id.VARIANTID == headerDetails[0].VARIANTID);

                //     for (var i = 0; i < oTableItems.length; i++) {
                //         // if (that.selectedApp === oTableItems[i].VARIANTNAME && oTableItems[i].APPLICATION_NAME === appName) {
                //             if (oTableItems[i].FIELD == "Manufacturing Location") {
                //                 var oCustTemplate = new sap.m.Token({
                //                     key: oTableItems[i].FIELD_CENTER,
                //                     text: oTableItems[i].VALUE
                //                 });
                //                 oLoc.push(oCustTemplate);
                //                 oCustTemplate = {};
                //                 oTokens = {
                //                     FIELD: oTableItems[i].FIELD,
                //                     VALUE: oTableItems[i].FIELD_CENTER
                //                 }
                //                 that.finaloTokens.push(oTokens);
                //                 that.oGModel.setProperty("/defaultLocation", oLoc);

                //             }
                //             else if (oTableItems[i].FIELD == "Assembly") {
                //                 var oCustTemplate = new sap.m.Token({
                //                     key: oTableItems[i].FIELD_CENTER,
                //                     text: oTableItems[i].VALUE
                //                 });
                //                 oAssem.push(oCustTemplate);
                //                 oCustTemplate = {};
                //                 oTokens = {
                //                     FIELD: oTableItems[i].FIELD,
                //                     VALUE: oTableItems[i].FIELD_CENTER
                //                 }
                //                 that.finaloTokens.push(oTokens);
                //                 that.oGModel.setProperty("/defaultAssembly", oAssem);

                //             }
                //             else if(oTableItems[i].FIELD == "Component"){
                //                 var oCustTemplate = new sap.m.Token({
                //                     key: oTableItems[i].FIELD_CENTER,
                //                     text: oTableItems[i].VALUE
                //                 });
                //                 oCompon.push(oCustTemplate);
                //                 oCustTemplate = {};
                //                 oTokens = {
                //                     FIELD: oTableItems[i].FIELD,
                //                     VALUE: oTableItems[i].FIELD_CENTER
                //                 }
                //                 that.finaloTokens.push(oTokens);
                //                 that.oGModel.setProperty("/defaultComponet", oCompon);

                //       }

                //         // }
                //     }

                //     that.oLoc.removeAllTokens();
                //     that.oProd.removeAllTokens();
                //     that.oComp.removeAllTokens();
                //     this._valueHelpDialogLoc
                //         .getAggregation("_dialog")
                //         .getContent()[1]
                //         .removeSelections();
                //     this._valueHelpDialogProd
                //         .getAggregation("_dialog")
                //         .getContent()[1]
                //         .removeSelections();
                //         this._valueHelpDialogComp
                //         .getAggregation("_dialog")
                //         .getContent()[1]
                //         .removeSelections();


                //     if (oLoc.length > 0) {
                //         oLoc.forEach(item => {
                //             that.oLoc.addToken(new sap.m.Token({
                //                 key: item.getKey(),
                //                 text: item.getText(),
                //                 editable: false
                //             })
                //             )
                //         })
                //         that.oGModel.setProperty("/setLocation",oLoc );

                //     }
                //     if (oAssem.length > 0) {
                //         oAssem.forEach(item => {
                //             that.oProd.addToken(new sap.m.Token({
                //                 key: item.getKey(),
                //                 text: item.getText(),
                //                 editable: false
                //             })
                //             )
                //         })
                //         that.oGModel.setProperty("/setAssembly",oAssem );

                //     }
                //     if (oCompon.length > 0) {
                //         oCompon.forEach(item => {
                //             that.oComp.addToken(new sap.m.Token({
                //                 key: item.getKey(),
                //                 text: item.getText(),
                //                 editable: false
                //             })
                //             )
                //         })
                //         that.oGModel.setProperty("/setComponent",oCompon );

                //     }
                //     sap.ui.core.BusyIndicator.hide();
                // }
                // else {
                sap.ui.core.BusyIndicator.hide();
                that.byId("locInputASCM").removeAllTokens();
                that.byId("AssemInputASCM").removeAllTokens();
                that.byId("CompInputASCM").removeAllTokens();


                // }
            }

        },
        onSettings: function () {
            if (!this._oDialog) {
                // Load the fragment
                this._oDialog = sap.ui.xmlfragment(
                    "idSettingsFrag",
                    "vcpapp.assemblycomponents.view.settings",
                    this
                );
                if (!this.getView().getModel("settingsModel")) {
                    var oSettingsModel = new sap.ui.model.json.JSONModel({
                        items: [
                            { name: "Location/Desc", key: "LOCATION_ID", select: true },
                            { name: "Assembly/Desc", key: "ASSEMBLY", select: true },
                            { name: "Component/Desc", key: "COMPONENT", select: true },
                            { name: "Component Type", key: "COMP_TYPE", select: true },
                            { name: "Component Quantity", key: "COMP_QTY", select: false },
                            { name: "Valid From", key: "VALID_FROM", select: true },
                            { name: "Valid To", key: "VALID_TO", select: true }
                        ],
                        sortItems: [
                            { name: "Location", key: "LOCATION_ID" },
                            { name: "Assembly", key: "ASSEMBLY" },
                            { name: "Valid From", key: "VALID_FROM" },
                            { name: "Valid To", key: "VALID_TO" }
                        ]
                    });
                    this.getView().setModel(oSettingsModel, "settingsModel");
                }


                this.getView().addDependent(this._oDialog);


                this._oDialog.bindElement({
                    path: "/",
                    model: "settingsModel"
                });
            }

            this._oDialog.open();
        },


        onCancel: function (oEvent) {
            this.settingsDialog.close();
        },

        onMenuAction: function (oEvent) {
            var oItem = oEvent.getParameter("item"),
                sItemPath = "";

            while (oItem instanceof MenuItem) {
                sItemPath = oItem.getText() + " > " + sItemPath;
                oItem = oItem.getParent();
            }

            sItemPath = sItemPath.substring(0, sItemPath.lastIndexOf(" > "));
            if (sItemPath == "Export") {
                that.onDownload();
            }

            if (sItemPath == "Export As") {
                sap.ui.getCore().byId("idInputASCM").setValue() == "";
                that.exportDialog.open();
            }
        },
        // onDownload:function(){

        //             var aCols, oSettings, oSheet, oData = [];

        //             if(sap.ui.getCore().byId("idInput").getValue() == ""){
        //             var sFileName = "Assembly Components";
        //             }
        //             else{
        //                 var sFileName = sap.ui.getCore().byId("idInput").getValue();   
        //             }
        //             that.tableData = that.byId("reviewTableASCM").getItems();

        //             that.tableData.forEach(e =>{
        //                 var data = e.getBindingContext().getObject();
        //                 delete data.__metadata;
        //                 oData.push(data)

        //             })

        //             var aCols = []
        //             var aDown = oData;
        //             for (var j = 0; j < Object.keys(aDown[0]).length; j++) {
        //                 aCols.push({
        //                     property: Object.keys(aDown[0])[j]
        //                 });
        //             }


        //             var oSettings = {
        //                 workbook: {
        //                     columns: aCols
        //                 },
        //                 dataSource: aDown,
        //                 fileName: sFileName,
        //                 worker: true
        //             };
        //             var oSheet = new sap.ui.export.Spreadsheet(oSettings);
        //             oSheet.build().finally(function () {
        //                 oSheet.destroy();
        //             });
        //             sap.m.MessageToast.show("File Downloaded Successfully")
        //         },

        onDownload: function () {
            var sFileName = sap.ui.getCore().byId("idInputASCM").getValue() || "Assembly Components";
            var oTable = this.byId("reviewTableASCM");
            // var oBinding = oTable.getBinding("items");
            var oBinding = oTable.getBinding("rows");

            var oData = [];
            var oModel = oBinding.getModel();
            var sPath = oBinding.getPath();
            if (sPath === "/") {
                oData = oModel.getData();
            } else {

                oData = oModel.getProperty(sPath);
            }


            oData = oData.map(item => {
                var cleanItem = {};
                Object.keys(item).forEach(key => {
                    if (key !== "__metadata") {
                        cleanItem[key] = item[key];
                    }
                });
                return cleanItem;
            });


            var aCols = Object.keys(oData[0] || {}).map(key => ({
                property: key
            }));


            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oData,
                fileName: sFileName,
                worker: true
            };

            // Create and build spreadsheet
            var oSheet = new sap.ui.export.Spreadsheet(oSettings);
            oSheet.build()
                .finally(function () {
                    oSheet.destroy();
                })
                .then(function () {
                    sap.m.MessageToast.show("File Downloaded Successfully");
                })
                .catch(function (error) {
                    sap.m.MessageToast.show("Error downloading file: " + error.message);
                    console.error("Download error:", error);
                });
        },
        onFragExport: function () {
            that.onDownload();
        },
        onCancel: function () {
            var that = this;
            if (this._oDialog) {
                this._oDialog.close();
            }
            if (this.exportDialog) {
                var oInput = sap.ui.getCore().byId("idInputASCM");
                if (oInput) {
                    oInput.setValue("");
                }
                this.exportDialog.close();
            }
        },

        onReviewsLoaded: function () {
            let oTable = that.byId("reviewTableASCM");
            let oBinding = oTable.getBinding("rows");
            let iTotalItems = oBinding.getLength();
            let oViewModel = this.getView().getModel("viewModel");
            if (!oViewModel) {
                oViewModel = new sap.ui.model.json.JSONModel({
                    tableCount: "(0)",
                    totalCount: "(0)"
                });
                this.getView().setModel(oViewModel, "viewModel");
            }
            oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
        },
        onClear: function () {
            var that = this;
            that.byId("locInputASCM").setValue("");
            that.byId("AssemInputASCM").setValue("");
            that.byId("CompInputASCM").setValue("");
            that.byId("locInputASCM").removeAllTokens();
            that.byId("AssemInputASCM").removeAllTokens();
            that.byId("CompInputASCM").removeAllTokens();
            this._valueHelpDialogLoc
                .getAggregation("_dialog")
                .getContent()[1]
                .removeSelections();
            this._valueHelpDialogProd
                .getAggregation("_dialog")
                .getContent()[1]
                .removeSelections();
            this._valueHelpDialogComp
                .getAggregation("_dialog")
                .getContent()[1]
                .removeSelections();
            // that.byId("locInputASCM").getBinding("value").filter([]);
            // that.byId("AssemInputASCM").getBinding("value").filter([]);
            // that.byId("CompInputASCM").getBinding("value").filter([]);
            var oTable = that.byId("reviewTableASCM");
            oTable.getBinding("rows").filter([]);
            var oModel = that.getView().getModel();
            if (oModel) {
                oModel.resetChanges();
            }
            //    that.onReviewsLoaded()
        },


        // onSort: function (oEvent) {
        //     var oView = this.getView();
        //     var oList = oView.byId("reviewTableASCM");
        //     var oBinding = oList.getBinding("items");

        //     // // Create a dialog for sorting options
        //     if (!this.sortDialog) {
        //         this.sortDialog = new sap.m.ViewSettingsDialog({
        //             title: "Sort",
        //             sortItems: [
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Location ID",
        //                     text: "Location ID"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Location Description",
        //                     text: "Location Description"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Component",
        //                     text: "Component"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Assembly",
        //                     text: "Assembly"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Component Description",
        //                     text: "Component Description"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Component Type",
        //                     text: "Component Type"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Critical Component",
        //                     text: "Critical Component"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Assembly Description",
        //                     text: "Assembly Description"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Valid From",
        //                     text: "Valid From"
        //                 }),
        //                 new sap.m.ViewSettingsItem({
        //                     key: "Valid To",
        //                     text: "Valid To"
        //                 })
        //             ],

        //             confirm: (oEvent) => {
        //                 var oSortItem = oEvent.getParameter("sortItem");
        //                 var bDescending = oEvent.getParameter("sortDescending");
        //                 var sKey = oSortItem.getKey();

        //                 var oSorter;
        //                 if (sKey === "OrderID") {
        //                     oSorter = new sap.ui.model.Sorter("OrderID", bDescending);
        //                 } else if (sKey === "OrderDate") {
        //                     oSorter = new sap.ui.model.Sorter("OrderDate", bDescending);
        //                 }

        //                 oBinding.sort(oSorter);
        //             }
        //         });
        //     }

        //     that.sortDialog.open();


        // },
        onAfterRendering: function () {
            var that = this;
            var that = this;
            that.data = [];
            that.skip = 0;
            that.getOwnerComponent().getModel("BModel").read("/getUserPreferences", {
                filters: [
                    new Filter("PARAMETER", FilterOperator.EQ, "MAX_RECORDS")
                ],
                success: function (oData) {
                    sap.ui.core.BusyIndicator.show(0);
                    var topCount = oData.results[0].PARAMETER_VALUE;
                    that.oGModel.setProperty("/MaxCount", topCount);
                    that.oLocList = sap.ui.getCore().byId("LocSlctListASCM");
                    that.oProdList = sap.ui.getCore().byId("prodSlctListASCM");
                    that.oCompList = sap.ui.getCore().byId("compSlctListASCM");
                    that.oLoc = that.byId("locInputASCM");
                    that.oProd = that.byId("AssemInputASCM");
                    that.oComp = that.byId("CompInputASCM");
                    that.loadData();
                },

                error: function (oData, error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Error retrieving user preferences: " + (error.message || "Unknown error"));
                },
            });
        },
        loadData: function () {
            var that = this;
            var topCount = that.oGModel.getProperty("/MaxCount");
            that.oModel.read("/getAsmbCompDesc", {
                filters: [new Filter("USER", FilterOperator.EQ, that.getUser())],
                urlParameters: {
                    "$skip": that.skip,
                    "$top": topCount
                },
                success: function (oData) {
                    sap.ui.core.BusyIndicator.hide();
                    if (oData.results && Array.isArray(oData.results)) {
                        if (topCount == oData.results.length) {
                            that.skip += parseInt(topCount);
                            that.data = that.data.concat(oData.results);
                            that.oGModel.setProperty("/locationProductData", that.data);
                            that.loadData();
                        } else {
                            that.skip = 0;
                            that.data = that.data.concat(oData.results);
                            that.oGModel.setProperty("/locationProductData", that.data);
                        }
                        var oDateFormat = sap.ui.core.format.DateFormat.getInstance({
                            pattern: "EEE, MMM dd, yyyy"
                        });

                        var formattedResults = oData.results.map(function (item) {
                            return {
                                ...item,
                                VALID_FROM: item.VALID_FROM ? oDateFormat.format(new Date(item.VALID_FROM)) : "",
                                VALID_TO: item.VALID_TO ? oDateFormat.format(new Date(item.VALID_TO)) : ""
                            };
                        });

                        that.oTable = that.byId("reviewTableASCM");

                        const keys = ['LOCATION_ID', 'LOCATION_DESC', 'ASSEMBLY', 'ASMB_DESC'];
                        const filtered = formattedResults.filter(
                            (
                                (s) => (o) =>
                                    ((k) => !s.has(k) && s.add(k))(keys.map((k) => o[k]).join("|"))
                            )(new Set())
                        );


                        var oTableModel = new sap.ui.model.json.JSONModel({
                            results: filtered
                        });

                        that.oTable.setModel(oTableModel);


                        // that.onReviewsLoaded()
                        oTableModel.setProperty("/originalResults", formattedResults);

                        var setupFilterModel = function (list, data, key) {
                            if (list) {
                                var filteredData = that.removeDuplicate(data, key);
                                var model = new sap.ui.model.json.JSONModel({
                                    results: filteredData
                                });
                                list.setModel(model);
                            }
                        };

                        // Setup filter lists
                        setupFilterModel(that.oLocList, formattedResults, 'LOCATION_ID');
                        setupFilterModel(that.oProdList, formattedResults, 'ASSEMBLY');
                        setupFilterModel(that.oCompList, formattedResults, 'COMPONENT');
                        // that.getVariantData()
                    } else {
                        MessageToast.show("Error No data found.");
                    }
                },
                error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Error loading data");
                },
            });
        },


        // Add this method to handle sorting
        onSort: function (sField, bDescending) {
            var oTable = this.byId("reviewTableASCM");
            var oModel = oTable.getModel();


            var aData = oModel.getProperty("/results").slice();


            aData.sort(function (a, b) {
                var x = a[sField];
                var y = b[sField];

                if (sField === "VALID_FROM" || sField === "VALID_TO") {
                    x = new Date(x);
                    y = new Date(y);
                }

                if (bDescending) {
                    return x < y ? 1 : -1;
                } else {
                    return x > y ? 1 : -1;
                }
            });
            oModel.setProperty("/results", aData);

        },


        onOk: function () {
            var oTable = this.byId("reviewTableASCM");
            var oSettingsModel = this.getView().getModel("settingsModel");
            var aColumns = oSettingsModel.getProperty("/items");


            aColumns.forEach(function (oColumn, index) {
                var oTableColumn = oTable.getColumns()[index];
                if (oTableColumn) {
                    oTableColumn.setVisible(oColumn.select);
                }
            });

            // Get sort settings and apply sort
            var oSortField = sap.ui.core.Fragment.byId("idSettingsFrag", "sortFieldASCM");
            var oSortOrder = sap.ui.core.Fragment.byId("idSettingsFrag", "sortOrderASCM");

            if (oSortField) {
                var sSortField = oSortField.getSelectedKey();
                var bDescending = oSortOrder.getSelectedIndex() === 1;
                this.onSort(sSortField, bDescending);
            }

            this._oDialog.close();

        },
        onCreate: function (oEvent) {
            // sap.ui.core.BusyIndicator.show();
            var array = [];
            var details = {};
            if (that.oLoc.getTokens().length > 0) {
                var sLocation = that.byId("locInputASCM").getTokens();
            }
            else {
                var sLocation = "";
            }
            var Field1 = that.byId("idLocASCM").getLabel();
            if (that.oProd.getTokens().length > 0) {
                var sProd = that.byId("AssemInputASCM").getTokens();
            }
            else {
                var sProd = ""
            }
            var Field2 = that.byId("idAssemASCM").getLabel();

            if (that.oComp.getTokens().length > 0) {
                var sComp = that.byId("CompInputASCM").getTokens()
            }
            var Field3 = that.byId("idCompASCM").getLabel();
            var varName = oEvent.getParameters().name;
            var sDefault = oEvent.getParameters().def;
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Configurable Product,Manufacturing Location & Customer Group")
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
                if (sLocation) {
                    for (var s = 0; s < sLocation.length; s++) {
                        details = {
                            Field: Field1,
                            FieldCenter: sLocation[s].getKey(),
                            Value: sLocation[s].getText(),
                            Default: defaultChecked
                        }
                        array.push(details);
                    }
                }
                if (sProd) {
                    for (var s = 0; s < sProd.length; s++) {
                        details = {
                            Field: Field2,
                            FieldCenter: sProd[s].getKey(),
                            Value: sProd[s].getText(),
                            Default: defaultChecked
                        }
                        array.push(details);
                    }
                }
                if (sComp) {
                    for (var s = 0; s < sComp.length; s++) {
                        details = {
                            Field: Field3,
                            FieldCenter: sComp[s].getKey(),
                            Value: sComp[s].getText(),
                            Default: defaultChecked
                        }
                        array.push(details);
                    }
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
                        that.byId("idMatList123ASCM").setModified(false);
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

        onManage: function (oEvent) {
            sap.ui.core.BusyIndicator.show();
            var oDelted = {}, deletedArray = [], count = 0;
            var totalVariantData = that.oGModel.getProperty("/VariantData");
            var selected = oEvent.getParameters();
            var variantUser = this.getUser();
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
                that.byId("idMatList123ASCM").setModel(that.viewDetails);
                that.byId("idMatList123ASCM").setDefaultKey(that.UniqueDefKey);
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
                    // that.onAfterRendering();
                },
                error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Failed to delete variant");
                },
            });
        },
        saveDefaultVariant: function (oEvent) {
            // sap.ui.core.BusyIndicator.show();
            var array = [];
            var details = {};
            if (that.oLoc.getTokens().length > 0) {
                var sLocation = that.byId("locInputASCM").getTokens();
            }
            var Field1 = that.byId("idLocASCM").getLabel();
            if (that.oProd.getTokens().length > 0) {
                var sProd = that.byId("AssemInputASCM").getTokens();
            }
            var Field2 = that.byId("idAssemASCM").getLabel();

            if (that.oComp.getTokens().length > 0) {
                var sComp = that.byId("CompInputASCM").getTokens()
            }
            var Field3 = that.byId("idCompASCM").getLabel();


            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Configurable Product,Manufacturing  Location & Customer Group")
            }

            if (sLocation) {
                for (var s = 0; s < sLocation.length; s++) {
                    details = {
                        Field: Field1,
                        FieldCenter: sLocation[s].getKey(),
                        Value: sLocation[s].getText(),
                        // Default: defaultChecked
                    }
                    array.push(details);
                }
            }
            if (sProd) {
                for (var s = 0; s < sProd.length; s++) {
                    details = {
                        Field: Field2,
                        FieldCenter: sProd[s].getKey(),
                        Value: sProd[s].getText(),
                        // Default: defaultChecked
                    }
                    array.push(details);
                }
            }
            if (sComp) {
                for (var s = 0; s < sComp.length; s++) {
                    details = {
                        Field: Field3,
                        FieldCenter: sComp[s].getKey(),
                        Value: sComp[s].getText(),
                        // Default: defaultChecked
                    }
                    array.push(details);
                }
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
                    MessageToast.show("Failed to create variant");
                },
            });
        },
        onNavPress: function () {
            if (sap.ushell && sap.ushell.Container && sap.ushell.Container.getService) {
                var oCrossAppNavigator = sap.ushell.Container.getService("CrossApplicationNavigation");
                // generate the Hash to display 
                var hash = (oCrossAppNavigator && oCrossAppNavigator.hrefForExternal({
                    target: {
                        semanticObject: "VCPDocument",
                        action: "Display"
                    }
                })) || "";
                var oStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
                oStorage.put("nodeId", 65);
                //Generate a  URL for the second application
                var url = window.location.href.split('#')[0] + hash;
                //Navigate to second app
                sap.m.URLHelper.redirect(url, true);
            }
        },

    });
});