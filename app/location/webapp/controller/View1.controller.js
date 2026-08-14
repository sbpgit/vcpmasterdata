sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MenuItem",
    "sap/ui/export/library",
    "sap/ui/export/Spreadsheet",
    "sap/m/MessageToast",
    "../model/formatter"
], (Controller, JSONModel, Filter, FilterOperator, MenuItem, exportLibrary, Spreadsheet, MessageToast, formatter) => {
    "use strict";
    var that;

    return Controller.extend("vcpapp.location.controller.View1", {
        formatter: formatter,

        onInit() {
            that = this; //
            //Model
            that.oDataModel = that.getOwnerComponent().getModel("BModel");
            that.table = that.byId("idTableLOC");


            if (!this.settingsDialog) {
                this.settingsDialog = sap.ui.xmlfragment("vcpapp.location.fragments.settings", this);
            }
            if (!this.valueHelp1Dialog1) {
                this.valueHelp1Dialog1 = sap.ui.xmlfragment("vcpapp.location.fragments.valueHelp1", this);
            }
            if (!this.valueHelp1Dialog2) {
                this.valueHelp1Dialog2 = sap.ui.xmlfragment("vcpapp.location.fragments.valueHelp2", this);
            }
            if (!this.exportDialog) {
                this.exportDialog = sap.ui.xmlfragment("vcpapp.location.fragments.exportFrag", this);
            }
            // that.viewDetails = new JSONModel();
            // that.viewDetails.setData({
            //     items12: []
            // });
            // that.byId("idMatList123LOC").setModel(that.viewDetails);



            that.callService();
            this.calculateDynamicRowCount();
            window.addEventListener("resize", this.calculateDynamicRowCount.bind(this));

        },
         calculateDynamicRowCount: function () {
            const oTable = this.getView().byId("idTableLOC");
 
            if (!oTable) return;
            const HEADER_HEIGHT = 280;
            const ROW_HEIGHT = 38;
 
            const screenHeight = window.innerHeight;
            const availableHeight = screenHeight - HEADER_HEIGHT;
 
            const rowCount = Math.floor(availableHeight / ROW_HEIGHT);
 
            oTable.setVisibleRowCount(rowCount);
        },
        //
        onAfterRendering: function () {
            that.oLoc = that.byId("idMultiInput1LOC");
            that.oLocType = that.byId("idMultiInput2LOC");
            that.oGModel = that.getOwnerComponent().getModel("oGModel");
            // that.getVariantData();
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
        //Variant code starts 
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
                        that.byId("idMatList123LOC").setModel(that.viewDetails);
                        that.UniqueDefKey = uniqueName[0].VARIANTID;
                        that.byId("idMatList123LOC").setDefaultKey(uniqueName[0].VARIANTID);
                        that.byId("idMatList123LOC").setSelectedKey(uniqueName[0].VARIANTID);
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
                                that.byId("idMatList123LOC").setDefaultKey((oData.results[i].VARIANTID));
                                that.byId("idMatList123LOC").setSelectedKey((oData.results[i].VARIANTID))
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
                        that.byId("idMatList123LOC").setModel(that.variantModel);
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatList123LOC").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatList123LOC").setSelectedKey((newVariant[0].VARIANTID))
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
                        that.byId("idMatList123LOC").setModel(that.viewDetails);
                        var Default = "Standard";
                        if (that.oGModel.getProperty("/newVaraintFlag") === "X") {
                            var newVariant = that.oGModel.getProperty("/newVariant");
                            that.handleSelectPress(newVariant[0].VARIANTNAME);
                            if (newVariant[0].DEFAULT === "Y") {
                                that.UniqueDefKey = newVariant[0].VARIANTID;
                                that.byId("idMatList123LOC").setDefaultKey((newVariant[0].VARIANTID));
                            }
                            that.byId("idMatList123LOC").setSelectedKey((newVariant[0].VARIANTID))
                            that.oGModel.setProperty("/newVaraintFlag", "");
                        } else {
                            that.UniqueDefKey = uniqueName[0].VARIANTID;
                            that.byId("idMatList123LOC").setDefaultKey((uniqueName[0].VARIANTID));
                            that.byId("idMatList123LOC").setSelectedKey((uniqueName[0].VARIANTID));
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
            var oLoc = [], oLocType = [], oTokens = {}, custToken = [];
            that.locProdFilters = [];
            that.finaloTokens = [];
            var oTableItems = that.oGModel.getProperty("/variantDetails");
            that.byId("idMatList123LOC").setModified(false);
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");

            that.oGModel.setProperty("/setLocation", '');
            that.oGModel.setProperty("/setType", '');
            that.oGModel.setProperty("/defaultLocation", "");
            that.oGModel.setProperty("/defaultType", "");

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
                        if (oTableItems[i].FIELD == "Demand Location") {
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
                        else if (oTableItems[i].FIELD = "Location Type") {
                            var oCustTemplate = new sap.m.Token({
                                key: oTableItems[i].FIELD_CENTER,
                                text: oTableItems[i].VALUE
                            });
                            oLocType.push(oCustTemplate);
                            oCustTemplate = {};
                            oTokens = {
                                FIELD: oTableItems[i].FIELD,
                                VALUE: oTableItems[i].FIELD_CENTER
                            }
                            that.finaloTokens.push(oTokens);
                            that.oGModel.setProperty("/defaultType", oLocType);

                        }


                    }
                }

                that.oLoc.removeAllTokens();
                that.oLocType.removeAllTokens();
                this.valueHelp1Dialog1
                    .getAggregation("_dialog")
                    .getContent()[1]
                    .removeSelections();
                this.valueHelp1Dialog2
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
                if (oLocType.length > 0) {
                    oLocType.forEach(item => {
                        that.oLocType.addToken(new sap.m.Token({
                            key: item.getKey(),
                            text: item.getText(),
                            editable: false
                        })
                        )
                    })
                    that.oGModel.setProperty("/setType", oLocType);

                }
                sap.ui.core.BusyIndicator.hide();
            }
            else {
                // let headerDetails = that.oGModel.getProperty("/headerDetails").filter(id => id.APPLICATION_NAME == "DefaultMulti" && id.VARIANTNAME == "defaultMulti");
                // if (!that.oGModel.getProperty("/fieldDetails")) {
                //     sap.ui.core.BusyIndicator.hide();
                //     return;
                // }
                // var oTableItems = that.oGModel.getProperty("/fieldDetails").filter(id => id.VARIANTID == headerDetails[0].VARIANTID);
                // if (headerDetails.length) {
                //     for (var i = 0; i < oTableItems.length; i++) {
                //         if (oTableItems[i].FIELD == "Demand Location") {
                //             var oCustTemplate = new sap.m.Token({
                //                 key: oTableItems[i].FIELD_CENTER,
                //                 text: oTableItems[i].VALUE
                //             });
                //             oLoc.push(oCustTemplate);
                //             oCustTemplate = {};
                //             oTokens = {
                //                 FIELD: oTableItems[i].FIELD,
                //                 VALUE: oTableItems[i].FIELD_CENTER
                //             }
                //             that.finaloTokens.push(oTokens);
                //             that.oGModel.setProperty("/defaultLocation", oLoc);

                //         }
                //         else if (oTableItems[i].FIELD == "Location Type") {
                //             var oCustTemplate = new sap.m.Token({
                //                 key: oTableItems[i].FIELD_CENTER,
                //                 text: oTableItems[i].VALUE
                //             });
                //             oLocType.push(oCustTemplate);
                //             oCustTemplate = {};
                //             oTokens = {
                //                 FIELD: oTableItems[i].FIELD,
                //                 VALUE: oTableItems[i].FIELD_CENTER
                //             }
                //             that.finaloTokens.push(oTokens);
                //             that.oGModel.setProperty("/defaultType", oLocType);
                //         }
                //     }

                //     that.oLoc.removeAllTokens();
                //     that.oLocType.removeAllTokens();
                //     this.valueHelp1Dialog1
                //         .getAggregation("_dialog")
                //         .getContent()[1]
                //         .removeSelections();
                //     this.valueHelp1Dialog2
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
                //         that.oGModel.setProperty("/setLocation", oLoc);
                //     }
                //     if (oLocType.length > 0) {
                //         oLocType.forEach(item => {
                //             that.oLocType.addToken(new sap.m.Token({
                //                 key: item.getKey(),
                //                 text: item.getText(),
                //                 editable: false
                //             })
                //             )
                //         })
                //         that.oGModel.setProperty("/setType", oLocType);
                //     }
                //     sap.ui.core.BusyIndicator.hide();

                // } else {
                    sap.ui.core.BusyIndicator.hide();
                    that.byId("idMultiInput1LOC").removeAllTokens();
                    that.byId("idMultiInput2LOC").removeAllTokens();
                // }
            }
            
            // else {
            // sap.ui.core.BusyIndicator.hide();
            // that.byId("idMultiInput1LOC").removeAllTokens();
            // that.byId("idMultiInput2LOC").removeAllTokens();


            // }
        },
        onCreate: function (oEvent) {
            // sap.ui.core.BusyIndicator.show();
            var array = [];
            var details = {};
            var sLocation = that.byId("idMultiInput1LOC").getTokens();
            var Field1 = that.byId("idMultiInput1LOC").getLabels()[0].mProperties.text
            var sProduct = that.byId("idMultiInput2LOC").getTokens();
            var Field2 = that.byId("idMultiInput2LOC").getLabels()[0].mProperties.text
            var varName = oEvent.getParameters().name;
            var sDefault = oEvent.getParameters().def;
            var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Configurable Product,Demand Location")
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
                if (sProduct) {
                    for (var s = 0; s < sProduct.length; s++) {
                        details = {
                            Field: Field2,
                            FieldCenter: sProduct[s].getKey(),
                            Value: sProduct[s].getText(),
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
                        that.byId("idMatList123LOC").setModified(false);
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
                that.byId("idMatList123LOC").setModel(that.viewDetails);
                that.byId("idMatList123LOC").setDefaultKey(that.UniqueDefKey);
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
                that.onAfterRendering()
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

        //Cancel fun starts
        onCancel: function () {
            if (that.settingsDialog) {
                that.settingsDialog.close();
            }
            if (that.exportDialog) {
                sap.ui.getCore().byId("idInputLOC").setValue() == "";
                that.exportDialog.close();
            }
        },
        callService: function () {
            that.oDataModel.read("/getLocation", {
                 headers: {
            "x-user-id": that.getUser(),
            },
            urlParameters:{
                "$top":50000
            },
                success: function (aData) {

                    that.aLocations = aData.results;
                    // that.byId("idTitleLOC").setText(`Locations (` + that.aLocations.length + `)`)
                    var oModel = new JSONModel();
                    oModel.setData({
                        getLocation: that.aLocations
                    })
                    that.byId("idTableLOC").setModel(oModel);

                },
                error: function () { }
            })

        },
        onSettings: function (oEvent) {

            that.settingsDialog.open();
            var aColumns = that.table.getColumns();
            var aVisFields = [];


            var aFieldNames = [
                {
                    "name": "Location"
                },
                {
                    "name": "Location Description"
                },
                {
                    "name": "Location Type"
                },
                {
                    "name": "Latitude"
                },
                {
                    "name": "Longitude"
                },
                {
                    "name": "Authorization Group"
                },
                {
                    "name": "Reserve Field1"
                },
                {
                    "name": "Reserve Field2"
                },
                {
                    "name": "Reserve Field3"
                },
                {
                    "name": "Reserve Field4"
                },
                {
                    "name": "Reserve Field5"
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

            sap.ui.getCore().byId("idListLOC").setModel(oModel);



        },

        onOk: function (oEvent) {

            var selKey = sap.ui.getCore().byId("idIconTabLOC").getSelectedKey();

            if (selKey == "Columns") {
                var aSelected = sap.ui.getCore().byId("idListLOC").getSelectedItems();

                var aColumns = that.table.getColumns();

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
                that.selSortOrder = sap.ui.getCore().byId("idSortOrdListLOC").getSelectedItem().mProperties.title;
                that.selSortBy = sap.ui.getCore().byId("idSortByListLOC").getSelectedItem().mProperties.title;
                that._sortTable();
            }

        },
        onValueHelpRequested1: function () {

            var oModel = new sap.ui.model.json.JSONModel();
            var aLocation = [];

            var selectedTokens = that.byId("idMultiInput1LOC").getTokens();
            var selectedIds = selectedTokens.map(token => token.getText());

            that.aLocations.forEach(e => {
                var obj = {
                    locationId: e.LOCATION_ID,
                    select: selectedIds.includes(e.LOCATION_ID)
                };
                aLocation.push(obj);
            });

            oModel.setData({
                items: aLocation
            });

            sap.ui.getCore().byId("valueHelpDialog1LOC").setModel(oModel);
            that.valueHelp1Dialog1.open();



        },
        // _handleValueHelpClose1:function(oEvent){
        //     var aSelectedItems = oEvent.getParameter("selectedItems"),
        // 		oMultiInput = that.byId("idMultiInput1LOC");

        // 	if (aSelectedItems && aSelectedItems.length > 0) {
        // 		aSelectedItems.forEach(function (oItem) {
        // 			oMultiInput.addToken(new sap.m.Token({
        // 				text: oItem.getTitle()
        // 			}));
        // 		});
        // 	}
        // },

        onValueHelpRequested2: function () {

            var oModel = new sap.ui.model.json.JSONModel();
            that.valueHelp1Dialog2.open();

            var aLocation = [];
            that.aLocations.forEach(e => {
                var obj = {
                    locationType: e.LOCATION_TYPE,
                    select: false
                };
                aLocation.push(obj);
            });

            // Remove duplicates
            var results = [];
            var map = new Map();
            for (var item of aLocation) {
                if (!map.has(item.locationType)) {
                    map.set(item.locationType, true);
                    results.push(item);
                }
            }

            var selectedTokens = that.byId("idMultiInput2LOC").getTokens();
            var selectedTypes = selectedTokens.map(token => token.getText());


            results.forEach(item => {
                if (selectedTypes.includes(item.locationType)) {
                    item.select = true;
                }
            });

            oModel.setData({
                items: results
            });

            sap.ui.getCore().byId("valueHelpDialog2LOC").setModel(oModel);

        },
        // _handleValueHelpClose2:function(oEvent){
        //     var aSelectedItems = oEvent.getParameter("selectedItems"),
        // 		oMultiInput = that.byId("idMultiInput2LOC");

        // 	if (aSelectedItems && aSelectedItems.length > 0) {
        // 		aSelectedItems.forEach(function (oItem) {
        // 			oMultiInput.addToken(new sap.m.Token({
        // 				text: oItem.getTitle()
        // 			}));
        // 		});
        // 	}
        // },

        onSearch: function () {
            var sQuery1 = that.byId("idSearchLOC").getValue();
            var aFilters = [];
            var table = that.byId("idTableLOC");
            var oBinding = table.getBinding("rows");

            if (sQuery1) {


                aFilters.push(new Filter({
                    filters: [
                        new Filter("LOCATION_ID", sap.ui.model.FilterOperator.Contains, sQuery1),
                        new Filter("LOCATION_DESC", sap.ui.model.FilterOperator.Contains, sQuery1),
                        new Filter("LOCATION_TYPE", sap.ui.model.FilterOperator.Contains, sQuery1),

                    ],
                    and: false
                }));
            }
            oBinding.filter(aFilters);
        },
        onGo: function () {
            var aFilters = [];
            var table = that.byId("idTableLOC");
            var oBinding = table.getBinding("rows");

            var aTokens1 = that.byId("idMultiInput1LOC").getTokens();
            var aTokens2 = that.byId("idMultiInput2LOC").getTokens();

            var aSubFilters1 = [];
            var aSubFilters2 = [];


            aTokens1.forEach(function (oToken) {
                aSubFilters1.push(new Filter("LOCATION_ID", sap.ui.model.FilterOperator.Contains, oToken.getText()));
            });


            aTokens2.forEach(function (oToken) {
                var value = oToken.getText();
                if (value === "") {
                    aSubFilters2.push(new Filter("LOCATION_TYPE", sap.ui.model.FilterOperator.EQ, ""));
                } else {
                    aSubFilters2.push(new Filter("LOCATION_TYPE", sap.ui.model.FilterOperator.Contains, value));
                }
            });


            if (aSubFilters1.length > 0) {
                aFilters.push(new Filter(aSubFilters1, false));
            }
            if (aSubFilters2.length > 0) {
                aFilters.push(new Filter(aSubFilters2, false));
            }


            if (aFilters.length > 0) {
                oBinding.filter(new Filter(aFilters, true));
            } else {
                oBinding.filter([]);
            }

            // if (aTokens1.length || aTokens2.length > 0) {
            //     that.saveDefaultVariant()
            // }
        },

        onReset: function () {

            that.byId("idSearchLOC").setValue("");
            var oMultiInput1 = that.byId("idMultiInput1LOC");
            oMultiInput1.removeAllTokens();

            var oMultiInput2 = that.byId("idMultiInput2LOC");
            oMultiInput2.removeAllTokens();
            that.onGo();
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

            if (sItemPath == "Export As...") {
                sap.ui.getCore().byId("idInputLOC").setValue() == "";
                that.exportDialog.open();
            }
        },
        onDownload: function () {

            var aCols, oSettings, oSheet, oData = [];

            if (sap.ui.getCore().byId("idInputLOC").getValue() == "") {
                var sFileName = "Locations";
            }
            else {
                var sFileName = sap.ui.getCore().byId("idInputLOC").getValue();
            }
            that.tableData = that.byId("idTableLOC").getItems();

            that.tableData.forEach(e => {
                var data = e.getBindingContext().getObject();
                delete data.__metadata;
                oData.push(data)

            })

            var aCols = []
            var aDown = oData;
            for (var j = 0; j < Object.keys(aDown[0]).length; j++) {
                aCols.push({
                    property: Object.keys(aDown[0])[j]
                });
            }


            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: aDown,
                fileName: sFileName,
                worker: true
            };
            var oSheet = new sap.ui.export.Spreadsheet(oSettings);
            oSheet.build().finally(function () {
                oSheet.destroy();
            });
            sap.m.MessageToast.show("File Downloaded Successfully")
            that.onCancel();
        },

        onFragExport: function () {

            that.onDownload();
        },

        _handleValueHelpSearch1: function (oEvent) {

            var sQuery = oEvent.getSource()._sSearchFieldValue;
            var aFilters = [];
            var list = sap.ui.getCore().byId("valueHelpDialog1LOC");
            var oBinding = list.getBinding("items");

            if (sQuery) {


                aFilters.push(new Filter({
                    filters: [
                        new Filter("locationId", sap.ui.model.FilterOperator.Contains, sQuery)


                    ],
                    and: false
                }));
            }
            oBinding.filter(aFilters);


        },

        _handleValueHelpSearch2: function (oEvent) {

            var sQuery = oEvent.getSource()._sSearchFieldValue;
            var aFilters = [];
            var list = sap.ui.getCore().byId("valueHelpDialog2LOC");
            var oBinding = list.getBinding("items");

            if (sQuery) {


                aFilters.push(new Filter({
                    filters: [
                        new Filter("locationType", sap.ui.model.FilterOperator.Contains, sQuery)

                    ],
                    and: false
                }));
            }
            oBinding.filter(aFilters);


        },

        _handleValueHelpClose1: function (oEvent) {
            var oTokenLoc = {}, newToken = [];
            var oMultiInput = that.byId("idMultiInput1LOC");
            oMultiInput.removeAllTokens();
            var selectedContexts = oEvent.getParameter("selectedContexts");

            if (selectedContexts && selectedContexts.length) {
                selectedContexts.forEach(oContext => {
                    oMultiInput.addToken(
                        new sap.m.Token({
                            key: oContext.getObject().locationId,
                            text: oContext.getObject().locationId,
                            editable: false

                        })
                    );
                    oTokenLoc = {
                        FIELD: "Location",
                        VALUE: oContext.getObject().locationId,
                    }
                    newToken.push(oTokenLoc)




                    // var existingTokens = oMultiInput.getTokens().map(token => token.getText());

                    // if (!existingTokens.includes(selectedValue)) {

                    //     var oToken = new sap.m.Token({
                    //         text: selectedValue
                    //     });
                    //     oMultiInput.addToken(oToken);
                    // }
                });
            }
            sap.ui.getCore().byId("valueHelpDialog1LOC").getBinding("items").filter([]);
            newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
            // if (that.finaloTokens.length > 0) {
            //     that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
            // }
            // if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
            //     that.byId("idMatList123LOC").setModified(true);
            // }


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
        //Not to get selected tokens duplicates in the multiInput field
        _handleValueHelpClose2: function (oEvent) {
            var oTokenLoc = {}, newToken = [];
            var oMultiInput = that.byId("idMultiInput2LOC");
            oMultiInput.removeAllTokens()
            var selectedContexts = oEvent.getParameter("selectedContexts");
            if (selectedContexts && selectedContexts.length) {
                selectedContexts.forEach(oContext => {
                    oMultiInput.addToken(
                        new sap.m.Token({
                            key: oContext.getObject().locationType,
                            text: oContext.getObject().locationType,
                            editable: false

                        })
                    );
                    oTokenLoc = {
                        FIELD: "Location Type",
                        VALUE: oContext.getObject().locationType,
                    }
                    newToken.push(oTokenLoc)




                    // var existingTokens = oMultiInput.getTokens().map(token => token.getText());

                    // if (!existingTokens.includes(selectedValue)) {

                    //     var oToken = new sap.m.Token({
                    //         text: selectedValue
                    //     });
                    //     oMultiInput.addToken(oToken);
                    // }
                });
            }
            sap.ui.getCore().byId("valueHelpDialog2LOC").getBinding("items").filter([]);
            newToken = newToken.sort(that.dynamicSortMultiple("VALUE"));
            if (that.finaloTokens.length > 0) {
                that.finaloTokens = that.finaloTokens.sort(that.dynamicSortMultiple("VALUE"));
            }
            if (JSON.stringify(newToken) !== JSON.stringify(that.finaloTokens)) {
                that.byId("idMatList123LOC").setModified(true);
            }

            // if (selectedContexts && selectedContexts.length) {
            //     selectedContexts.forEach(oContext => {
            //         var selectedValue = oContext.getObject().locationType;

            //         var existingTokens = oMultiInput.getTokens().map(token => token.getText());

            //         if (!existingTokens.includes(selectedValue)) {
            //             var oToken = new sap.m.Token({
            //                 text: selectedValue
            //             });
            //             oMultiInput.addToken(oToken);
            //         }
            //     });
            // }
        },



        _sortTable: function (bDescending) {

            if (that.selSortBy == "Location") {
                that.colName = "LOCATION_ID"
            }
            if (that.selSortBy == "Location Description") {
                that.colName = "LOCATION_DESC"
            }
            if (that.selSortBy == "Location Type") {
                that.colName = "LOCATION_TYPE"
            }
            if (that.selSortBy == "Latitude") {
                that.colName = "LATITUDE"
            }
            if (that.selSortBy == "Longitude") {
                that.colName = "LONGITUTE"
            }
            if (that.selSortBy == "Authorization Group") {
                that.colName = "AUTH_GROUP"
            }
            if (that.selSortBy == "Reserve Field1") {
                that.colName = "RESERVE_FIELD1"
            }
            if (that.selSortBy == "Reserve Field2") {
                that.colName = "RESERVE_FIELD2"
            }
            if (that.selSortBy == "Reserve Field3") {
                that.colName = "RESERVE_FIELD3"
            }
            if (that.selSortBy == "Reserve Field4") {
                that.colName = "RESERVE_FIELD4"
            }
            if (that.selSortBy == "Reserve Field5") {
                that.colName = "RESERVE_FIELD5"
            }

            if (that.selSortOrder == "Ascending") {
                var bDescending = false;
            }
            if (that.selSortOrder == "Descending") {
                var bDescending = true;
            }
            var oTable = this.getView().byId("idTableLOC");
            var oBinding = oTable.getBinding("items");

            var sSortField = that.colName;

            if (oBinding) {
                oBinding.sort(new sap.ui.model.Sorter(sSortField, bDescending));
            }

            this.settingsDialog.close();
        },
        saveDefaultVariant: function () {
            var array = [];
            var details = {};
            var sLocation = that.byId("idMultiInput1LOC").getTokens();
            var Field1 = that.byId("idMultiInput1LOC").getLabels()[0].mProperties.text
            var sProduct = that.byId("idMultiInput2LOC").getTokens();
            var Field2 = that.byId("idMultiInput2LOC").getLabels()[0].mProperties.text
            // var varName = oEvent.getParameters().name;
            // var sDefault = oEvent.getParameters().def;
            // var appName = this.getOwnerComponent().getManifestEntry("/sap.app/id");
            if (!sLocation && !sProduct.length === 0) {
                sap.ui.core.BusyIndicator.hide();
                return MessageToast.show("No values selected in filters Demand Location, Location Type")
            }

            // if (varName) {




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
            if (sProduct) {
                for (var s = 0; s < sProduct.length; s++) {
                    details = {
                        Field: Field2,
                        FieldCenter: sProduct[s].getKey(),
                        Value: sProduct[s].getText(),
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

            //    console.log(JSON.stringify(array));
            this.getOwnerComponent().getModel("BModel").callFunction("/createVariant", {
                method: "GET",
                urlParameters: {
                    Flag: "N",
                    USER: (that.oGModel.getProperty("/UserId")),
                    VARDATA: JSON.stringify(array)
                },
                success: function (oData) {
                    // that.oGModel.setProperty("/newVariant", oData.results);
                    // that.oGModel.setProperty("/newVaraintFlag", "X");
                    // that.byId("idMatList123LOC").setModified(false);
                    // that.onAfterRendering();
                    sap.ui.core.BusyIndicator.hide();
                },
                error: function (error) {
                    sap.ui.core.BusyIndicator.hide();
                    MessageToast.show("Failed to create variant");
                },
            });
            // }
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
                oStorage.put("nodeId", 54);
                //Generate a  URL for the second application
                var url = window.location.href.split('#')[0] + hash;
                //Navigate to second app
                sap.m.URLHelper.redirect(url, true);
            }
        },
        onReviewsLoaded:function()
        {
            let oTable = that.byId("idTableLOC");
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
        }


    });
});