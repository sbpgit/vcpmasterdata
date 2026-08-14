sap.ui.define([
    "vcpconfigprod/controller/BaseController",
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "../model/formatter"
],
    function (BaseController,Controller, JSONModel, Filter, FilterOperator, MessageToast, MessageBox,formatter) {
        "use strict";
        var oGModel, that;
        return BaseController.extend("vcpconfigprod.controller.Home", {
            formatter:formatter,
            onInit: function () {
                that = this;
                  this._busyDialog = new sap.m.BusyDialog({
        text: "Loading data, please wait..."
    });
                that.oGModel = that.getOwnerComponent().getModel("oGModel");
                that.skip = 0;
                that.arrayData = [];

                that.ProdListModel = new JSONModel();
                that.charModel = new JSONModel();
                that.ProdListModel.setSizeLimit(1000);
                that.charModel.setSizeLimit(1000);
                that.loc = new JSONModel();
                that.ListModel = new JSONModel();
                that.locModel = new JSONModel();
                that.prodModel = new JSONModel();
                that.classnameModel = new JSONModel();
                that.Characs = [];
                // that.charnameModel = new JSONModel();
                // that.charvalueModel = new JSONModel();
                this._oCore = sap.ui.getCore();
                if (!this._valueHelpDialogLoc) {
                    this._valueHelpDialogLoc = sap.ui.xmlfragment(
                        "vcpconfigprod.fragments.LocDialog",
                        this
                    );
                    this.getView().addDependent(this._valueHelpDialogLoc);
                }
                if (!this._valueHelpDialogProd) {
                    this._valueHelpDialogProd = sap.ui.xmlfragment(
                        "vcpconfigprod.fragments.ProdDialog",
                        this
                    );
                    this.getView().addDependent(this._valueHelpDialogProd);
                }
                if (!this._valueHelpDialogclassName) {
                    this._valueHelpDialogclassName = sap.ui.xmlfragment(
                        "vcpconfigprod.fragments.className",
                        this
                    );
                    this.getView().addDependent(this._valueHelpDialogclassName);
                }
                if (!that._onCreateDialog) {
                    this._onCreateDialog = sap.ui.xmlfragment(
                        "vcpconfigprod.fragments.onCreate",
                        that
                    );
                    that.getView().addDependent(that._onCreateDialog);
                }

                that.oList = this.byId("ProdListPPT");
                // that.arrayData = [];

                this.oProdList = this._oCore.byId(
                    this._valueHelpDialogProd.getId() + "-list"
                );
                this.oLocList = this._oCore.byId(
                    this._valueHelpDialogLoc.getId() + "-list"
                );

                this.oClassnameList = this._oCore.byId(
                    this._valueHelpDialogclassName.getId() + "-list"
                );
                that.getRolesAccessData()



                that.loc = [];      // getLocProd function
                that.data = [];     // getallLoc function
                that.aData = [];    // getallLoc function
                that.item = []      // getData function
                that.oCharData = [] // onCharDetails function
                that.oPrData = []   // onLocS function

                // that.ListModel.setSizeLimit(1000);
                // that.locModel.setSizeLimit(1000);
                // that.prodModel.setSizeLimit(1000);
                // that.classnameModel.setSizeLimit(1000);
                sap.ui.core.BusyIndicator.show();
                that.getOwnerComponent().getModel("BModel").read("/getUserPreferences", {
                    filters: [
                        new Filter("PARAMETER", FilterOperator.EQ, "MAX_RECORDS")
                    ],
                    success: function (oData) {
                        that.oGModel.setProperty("/MaxCount", oData.results[0].PARAMETER_VALUE);
                        that.getallLoc();
                        that.getLocProd();
                        that.getData();

                    },
                    error: function (oData, error) {
                        console.log(error)
                        sap.ui.core.BusyIndicator.hide();
                    },
                });

                that.getEnable();
                that.calculateDynamicRowCount()
                // that.onAfterRendering();
            },
            calculateDynamicRowCount: function () {
                const oTable = this.getView().byId("ProdListPPT");

                if (!oTable) return;
                const HEADER_HEIGHT = 230;
                const ROW_HEIGHT = 43;

                const screenHeight = window.innerHeight;
                const availableHeight = screenHeight - HEADER_HEIGHT;

                const rowCount = Math.floor(availableHeight / ROW_HEIGHT);

                oTable.setVisibleRowCount(rowCount);
            },

            onAfterRendering: function () {
                that.skip = 0;

                that.getallLoc();
                that.getLocProd();
                that.getData();
                //  that.getLocProd();
                //   that.getData();

                // setting data based on button click in Home view

                // Calling service to get the location data into the fragment location

            },
            getRolesAccessData: function () {
                var that = this;
                var oModel = this.getOwnerComponent().getModel("BModel");

                var aFilters = [
                    new sap.ui.model.Filter("USER", sap.ui.model.FilterOperator.EQ, this.getUser())
                ];

                var aAllResults = [];
                var iSkip = 0;
                var iTop = 5000; 

                function readBatch() {
                    oModel.read("/getRolesAccess", {
                        filters: aFilters,
                        urlParameters: {
                            "$top": iTop,
                            "$skip": iSkip
                        },
                        success: function (oData) {
                            aAllResults = aAllResults.concat(oData.results);

                            if (oData.results.length === iTop) {
                                iSkip += iTop;
                                readBatch(); 
                            } else {
                                that._aAllRoles = aAllResults
                                that._prepareRolesLookup(aAllResults);
                            }
                        },
                        error: function () {
                            sap.m.MessageToast.show("Error while fetching roles access");
                        }
                    });
                }

                readBatch();
            },
            _prepareRolesLookup: function (aResults) {
                var oLookup = {};

                aResults.forEach(function (o) {
                    var sKey = o.PRODUCT_ID + "|" + o.REF_PRODID;
                    oLookup[sKey] = {
                        UPDATE: o.UPDATE,
                        DELETE: o.DELETE,
                        CREATE: o.CREATE
                    };
                });

                var oRolesModel = new sap.ui.model.json.JSONModel(oLookup);
                this.getView().setModel(oRolesModel, "rolesModel");
            },
            _evaluateCreatePermission: function () {
                if (!this._onCreateDialog) return;

                var oCreateModel = this._onCreateDialog.getModel("createModel");

                var bLocSel = oCreateModel.getProperty("/LOCATION_SELECTED");
                var bProdSel = oCreateModel.getProperty("/REF_PROD_SELECTED");

                if (!bLocSel || !bProdSel) {
                    oCreateModel.setProperty("/CREATE_ALLOWED", false);
                    return;
                }

                var sLocation = sap.ui.getCore().byId("idlocPPT").getValue();
                var sRefProdId = sap.ui.getCore().byId("idrefprodPPT").getValue();

                var aAllRoles = this._aAllRoles || [];

                // Check if location matches FACTORY_LOC or DEMAND_LOC for this REF_PRODID
                var bAllowed = aAllRoles.some(function (o) {
                    return o.REF_PRODID === sRefProdId &&
                        (o.FACTORY_LOC === sLocation || o.DEMAND_LOC === sLocation) &&
                        o.CREATE === true;
                });

                oCreateModel.setProperty("/CREATE_ALLOWED", bAllowed);
            },
 

           

            getLocProd: function () {
                // that.loc = [];
                var topCount = that.oGModel.getProperty("/MaxCount");

                that.getOwnerComponent().getModel("BModel").read("/getLocProd", {
                    urlParameters: {
                        "$skip": that.skip,
                        "$top": topCount
                    },
                    success: function (aData) {

                        if (topCount == aData.results.length) {
                            that.skip += parseInt(topCount);
                            that.loc = that.loc.concat(aData.results);
                            that.getLocProd();
                        } else {
                            that.skip = 0;
                            that.loc = that.loc.concat(aData.results);
                            that.getOwnerComponent().getModel("oGModel").setProperty("/locations", that.loc);
                            let aLoc = removeDuplicate(aData.results, 'PRODUCT_ID');
                            that.locModel1 = new JSONModel();
                            that.locModel1.setData({
                                results: aLoc,
                            });
                            that.locModel1.setSizeLimit(30000);
                            //    that.getView().setModel(that.locModel1, "locModel1");
                            // that.getView().getModel("locModel1").updateBindings();

                            // that.loc.setData(aLoc);
                            function removeDuplicate(array, key) {
                                var check = new Set();
                                return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                            }

                            //   sap.ui.core.BusyIndicator.hide()
                        }
                    },
                    error: function () {
                        MessageToast.show("Failed to get data");
                        sap.ui.core.BusyIndicator.hide()
                    }
                })
            },
            onReviewsLoaded: function () {
                let oTable = that.byId("ProdListPPT");
                let oBinding = oTable.getBinding("rows");
                let iTotalItems = oBinding.getLength();
                let oViewModel = this.getView().getModel("viewModel");
                if (!oViewModel) {
                    oViewModel = new sap.ui.model.json.JSONModel({
                        tableCount: "(0)",
                    });
                    this.getView().setModel(oViewModel, "viewModel");
                }
                oViewModel.setProperty("/tableCount", "(" + iTotalItems + ")");
            },

            getallLoc: function () {
                //     that.aData = [];
                var topCount = that.oGModel.getProperty("/MaxCount")

                that.getOwnerComponent().getModel("BModel").read("/getRolesLocProd", {
                    urlParameters: {
                        "$skip": that.skip,
                        "$top": topCount
                    },
                       filters:  [new Filter(
                    "USER",
                    FilterOperator.EQ,
                    that.getUser()
                )],
                    success: function (oData) {

                        if (topCount == oData.results.length) {
                            that.skip += parseInt(topCount);
                            that.data = that.data.concat(oData.results);
                            that.getallLoc();
                        } else {
                            that.skip = 0;
                            that.data = that.data.concat(oData.results);
                            // function removeDuplicate(array, key) {
                            //     var check = new Set();
                            //     return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                            // }
                            var aLoc = that.removeDuplicate(oData.results, 'DEMAND_LOC');
                            aLoc = aLoc.sort((a, b) => a.DEMAND_LOC.localeCompare(b.DEMAND_LOC, undefined, { numeric: true, sensitivity: 'base' }));
                            // .results = that.locModel
                            that.locModel.setData({ results1: aLoc });
                            that.oLocList.setModel(that.locModel);
                            // sap.ui.core.BusyIndicator.hide()
                        }
                    },

                    error: function () {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("Failed to get configurable products");
                    },
                });
            },

            getData: function () {
                //  sap.ui.core.BusyIndicator.show();
                // Calling service to get the product data
                var topCount = that.oGModel.getProperty("/MaxCount")
                that.getOwnerComponent().getModel("BModel").read("/genPartialProd", {
                    urlParameters: {
                        "$skip": that.skip,
                        "$top": topCount
                    },
                    success: function (oData) {
                        if (topCount == oData.results.length) {
                            that.skip += parseInt(topCount);
                            that.item = that.item.concat(oData.results);
                            that.getData();
                        } else {
                            that.skip = 0;
                            that.item = that.item.concat(oData.results);
                            that.filterCheck(that.item);
                            that.arrayData = that.item;

                            let getConfigProducts = that.getOwnerComponent().getModel('Configproducts_model').getData().items;
                            that.getFilterPartialByConfig = [];
                            if(getConfigProducts != undefined){
                            getConfigProducts.forEach(element => {
                                let filterPartials = that.arrayData.filter(i =>
                                    i.REF_PRODID === element.PRODUCT_ID && i.CONFIGPROD_CHK !== 'X'
                                );
                                that.getFilterPartialByConfig.push(...filterPartials);
                            });
                        }
                            function removeProdDuplicate(array, key) {
                                var check = new Set();
                                return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                            }
                            var oProdu = removeProdDuplicate(that.getFilterPartialByConfig, 'PRODUCT_ID');

                            that.ProdListModel.setData({
                                results: oProdu
                            });

                            that.oList.setModel(that.ProdListModel);
                            var iParList = that.ProdListModel.oData.results.length
                            that.byId("TitlePPT").setText("Partial Products" + "  " + "(" + (iParList) + ")")
                            function removeDuplicate(array, key) {
                                var check = new Set();
                                return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                            }
                            var aLoc = removeDuplicate(oData.results, 'LOCATION_ID');
                            aLoc.unshift({
                                LOCATION_ID: "ALL",
                            });
                            that.LocModel = new JSONModel();
                            that.LocModel.setData({
                                LocData: aLoc
                            });
                            // that.byId("locSelectPPT").setModel(that.LocModel);
                            sap.ui.core.BusyIndicator.hide()
                        }
                    },
                    error: function (oData, error) {
                        sap.ui.core.BusyIndicator.hide();
                        // MessageToast.show("error");
                    },
                });
            },

            onLocS: function (oEvent) {
                that.ProdListModel = new JSONModel();
                that.ProdModel = new JSONModel();
                if (oEvent == undefined) {
                    var selectedLoc = "ALL"
                    that.byId("locSelectPPT").setSelectedKey("ALL")

                }
                else {
                    var selectedLoc = oEvent.getParameters().selectedItem.getText();
                }
                var aData = that.arrayData;
                function removeProdDuplicate(array, key) {
                    var check = new Set();
                    return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                }
                aData = removeProdDuplicate(aData, "PRODUCT_ID")
                that.byId("prodSelectPPT").setSelectedKeys();
                that.byId("idSearchPPT").setValue();
                if (selectedLoc !== "ALL") {
                    that.prodData = that.arrayData.filter(function (aComp) {
                        return aComp.LOCATION_ID === selectedLoc;
                    });
                    that.ProdModel.setData({
                        ProdData: that.prodData
                    });
                    that.byId("prodSelectPPT").setModel(that.ProdModel);

                } else {
                    that.prodData = aData;
                    that.ProdModel.setData({
                        ProdData: []
                    });
                    that.byId("prodSelectPPT").setModel(that.ProdModel);
                }
                that.ProdListModel.setData({
                    results: that.prodData
                });
                that.oList.setModel(that.ProdListModel);
                var iParList = that.ProdListModel.oData.results.length
                that.byId("TitlePPT").setText("Partial Products" + "  " + "(" + (iParList) + ")")
            },

            onProdS: function (oEvent) {
                var oSource = oEvent.getSource();

                var aData = that.arrayData;
                that.filterdata = [];
                that.byId("idSearchPPT").setValue("");
                if (oSource.getSelectedKeys().length > 0) {
                    for (var i = 0; i < oSource.getSelectedKeys().length; i++) {
                        var tableData = aData.filter(function (aComp) {
                            return aComp.LOCATION_ID === that.byId("locSelectPPT").getSelectedKey() && aComp.PRODUCT_ID === oSource.getSelectedKeys()[i];
                        });

                        that.filterdata = that.filterdata.concat(tableData);
                    }
                } else {
                    that.filterdata = that.prodData;
                }

                that.ProdListModel.setData({
                    results: that.filterdata
                });
                that.oList.setModel(that.ProdListModel);
                var iParList = that.ProdListModel.oData.results.length
                that.byId("TitlePPT").setText("Partial Products" + "  " + "(" + (iParList) + ")")



            },

            getEnable: function () {

                var oModel = this.getOwnerComponent().getModel("BModel");
                var vUser = this.getUser();
                var oEntry = {
                    USERDATA: []
                };
                let oParamVals = {
                    USEREMAIL: vUser
                };
                oEntry.USERDATA.push(oParamVals);
                oModel.callFunction("/genUserAppVisibility", {
                    method: "GET",
                    urlParameters: {
                        FLAG: 'G',
                        USERDATA: JSON.stringify(oEntry.USERDATA)
                    },
                    success: function (oData) {
                        var aResults = oData.results;
                        if (aResults.length > 0) {
                            var isUserLoggedIn = true;
                        }
                        // if (isUserLoggedIn) {
                        //     if (aResults[0].DELETE_CHK === "disabled") {
                        //         that.byId("idProdDelPPT").setEnabled(false);
                        //     }
                        //     if (aResults[0].UPDATE_CHK == "disabled") {
                        //         that.byId("idUpdatePPT").setEnabled(false);
                        //     }
                        //     if (aResults[0].CREATE_CHK == "disabled") {
                        //         that.byId("idAddPPT").setEnabled(false);
                        //     }
                        // }
                        else {
                            that.byId("idProdDelPPT").setEnabled(false);
                            // that.byId("idUpdatePPT").setEnabled(false);
                            that.byId("idAddPPT").setEnabled(false);
                        }
                    },
                    error: function (oData, error) {
                        MessageToast.show("error");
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
                    oStorage.put("nodeId", 64);

                    //Generate a  URL for the second application
                    var url = window.location.href.split('#')[0] + hash;
                    //Navigate to second app
                    sap.m.URLHelper.redirect(url, true);
                }
            },

            onCharDetails: function () {
                let getIndex = that.byId("ProdListPPT").getSelectedIndex();
                let oSel = that.byId("ProdListPPT").getContextByIndex(getIndex).getObject()
                var sSelLoc = oSel.LOCATION_ID
                var sSelProd = oSel.PRODUCT_ID
                var sSelrefProd = oSel.REF_PRODID
                sap.ui.core.BusyIndicator.show();
                var topCount = that.oGModel.getProperty("/MaxCount");
                sap.ui.core.BusyIndicator.hide();
                var oFCL = that.oView.getParent().getParent()
                oFCL.setLayout(sap.f.LayoutType.TwoColumnsMidExpanded);
                that.getView().getModel("oGModel").setProperty("/sSelProd", sSelProd)
                sap.ui.controller("vcpconfigprod.controller.DetailView").getCharDetails(oSel);
            },

            onCreate: function (oEvent) {
                that.emptyModel = new JSONModel({
                    results: []
                });
                oGModel = that.getOwnerComponent().getModel("oGModel");
                oGModel.setProperty("/sFlag", "");
                if (oEvent.getSource().getTooltip().includes("Create")) {
                    oGModel.setProperty("/sFlag", "C");

                    sap.ui.getCore().byId("idClassPPT").setTitle("Create Product");
                    sap.ui.getCore().byId("idlocPPT").setEditable(true);
                    sap.ui.getCore().byId("idProdPPT").setEditable(true);
                    sap.ui.getCore().byId("idrefprodPPT").setEditable(true);

                    sap.ui.getCore().byId("idlocPPT").setValue("");
                    sap.ui.getCore().byId("idProdPPT").setValue("");
                    sap.ui.getCore().byId("idProdDescPPT").setValue("");
                    sap.ui.getCore().byId("idrefprodPPT").setValue("");

                    that.ListModel.setData({
                        results: that.aData
                    });
                    sap.ui.getCore().byId("idprodPanelPPT").setExpanded(true);
                      var oCreateModel = new sap.ui.model.json.JSONModel({
                        LOCATION_SELECTED: false,
                        REF_PROD_SELECTED: false,
                        CREATE_ALLOWED: false
                    });

                    that._onCreateDialog.setModel(oCreateModel, "createModel");
                    that._onCreateDialog.open();

                } else {
                    var oTable = this.byId("ProdListPPT");
                    // var iSelectedIndex = oTable.getSelectedIndex();
                    var iSelectedIndex =  oEvent.getSource().getBindingContext().getObject();

                    if (iSelectedIndex) {
                        that.emptyModel.setData({ results: [] });

                        // var oContext = oTable.getContextByIndex(iSelectedIndex);
                        var oTableItem = iSelectedIndex //oContext.getObject();

                        oGModel.setProperty("/Loc", oTableItem.LOCATION_ID);
                        oGModel.setProperty("/Prod", oTableItem.PRODUCT_ID);
                        oGModel.setProperty("/ProdDes", oTableItem.PROD_DESC);
                        oGModel.setProperty("/refProd", oTableItem.REF_PRODID);
                        oGModel.setProperty("/sFlag", "E");

                        sap.ui.getCore().byId("idClassPPT").setTitle("Update Product");
                        sap.ui.getCore().byId("idlocPPT").setEditable(false);
                        sap.ui.getCore().byId("idProdPPT").setEditable(false);
                        sap.ui.getCore().byId("idrefprodPPT").setEditable(false);

                        sap.ui.getCore().byId("idlocPPT").setValue(oGModel.getProperty("/Loc"));
                        sap.ui.getCore().byId("idProdPPT").setValue(oGModel.getProperty("/Prod"));
                        sap.ui.getCore().byId("idProdDescPPT").setValue(oGModel.getProperty("/ProdDes"));
                        sap.ui.getCore().byId("idrefprodPPT").setValue(oGModel.getProperty("/refProd"));

                        // Ensure getCharData only adds data once
                        that.getCharData();
                        sap.ui.getCore().byId("idprodPanelPPT").setExpanded(false);

                        that._onCreateDialog.open();

                    } else {
                        MessageToast.show("Select product to update");
                    }
                }
            },

            handleValueHelp: function (oEvent) {
                var sId = oEvent.getParameter("id");
                oGModel.setProperty("/OpenProdInut", "");
                // Location Dialog
                if (sId.includes("loc")) {

                    that._valueHelpDialogLoc.open();
                    // Product Dialog
                } else if (sId.includes("idrefprodPPT")) {
                    that.ProdData();
                    if (sap.ui.getCore().byId("idlocPPT").getValue()) {
                        oGModel.setProperty("/OpenProdInut", "RP");
                        that._valueHelpDialogProd.open();
                    } else {
                        MessageToast.show("Select Location");
                    }
                } else if (sId.includes("idProdPPT")) {
                    that.ProdData();
                    if (sap.ui.getCore().byId("idlocPPT").getValue()) {
                        oGModel.setProperty("/OpenProdInut", "NP");
                        that._valueHelpDialogProd.open();
                    } else {
                        MessageToast.show("Select Location");
                    }
                } else if (sId.includes("idAddFragPPT")) {
                    if (sap.ui.getCore().byId("idlocPPT").getValue() && sap.ui.getCore().byId("idProdPPT").getValue()
                        && sap.ui.getCore().byId("idrefprodPPT").getValue()) {
                        that._valueHelpDialogclassName.open();
                    } else {
                        MessageToast.show("Select Location/ Partial/ Ref Product");
                    }
                }
                // else if (sId.includes("Classname")) {
                //     that._valueHelpDialogclassName.open();
                // } else if (sId.includes("Charname")) {
                //     that._valueHelpDialogcharName.open();
                // } else if (sId.includes("Charval")) {
                //     that._valueHelpDialogcharValue.open();
                // }
            },
            // Handle selection
            handleSelection: function (oEvent) {
                that.oGModel = that.getOwnerComponent().getModel("oGModel");
                var sId = oEvent.getParameter("id"),
                    oItem = oEvent.getParameter("selectedItems"),
                    aSelectedItems,
                    aODdata = [];
                var count = 0;
                //Location list
                if (sId.includes("Loc")) {
                    //   sap.ui.core.BusyIndicator.show();
                    that.oLoc = sap.ui.getCore().byId("idlocPPT");
                    that.oProd = sap.ui.getCore().byId("idrefprodPPT");
                    aSelectedItems = oEvent.getParameter("selectedItems");
                    that.oLoc.setValue(aSelectedItems[0].getTitle());
                    that.oGModel.setProperty(
                        "/SelectedLoc",
                        aSelectedItems[0].getTitle()
                    );
                    // Removing the input box values when Location changed
                    that.oProd.setValue("");
                    sap.ui.getCore().byId("idProdPPT").setValue("");
                    that.oGModel.setProperty("/SelectedProd", "");


                    // Product list
                } else if (sId.includes("prod")) {
                    if (oGModel.getProperty("/OpenProdInut") === "RP") {
                        that.oProd = sap.ui.getCore().byId("idrefprodPPT");
                        aSelectedItems = oEvent.getParameter("selectedItems");
                        that.oProd.setValue(aSelectedItems[0].getTitle());
                        that.oGModel.setProperty(
                            "/SelectedProd",
                            aSelectedItems[0].getTitle()
                        );
                        that.aData = [];
                        that.ListModel.setData({
                            results: that.aData
                        });
                        sap.ui.getCore().byId("idCharListPPT").setModel(that.ListModel);
                        that.charData();
                        // that.byId("idClassname").setValue("");
                        // that.byId("idClassno").setValue("");
                        // that.byId("idCharname").setValue("");
                        // that.byId("idCharno").setValue("");
                        // that.byId("idCharval").setValue("");
                        // that.byId("idCharvalno").setValue("");
                        if (sap.ui.getCore().byId("idProdPPT").getValue()) {
                            sap.ui.getCore().byId("idprodPanelPPT").setExpanded(false);
                            // that.byId("idCharPanel").setExpanded(true);
                        } else {
                            MessageToast.show("Please enter product");
                        }

                    } else if (oGModel.getProperty("/OpenProdInut") === "NP") {
                        that.oNewProd = that.byId("idProdPPT");
                        aSelectedItems = oEvent.getParameter("selectedItems");
                        that.oNewProd.setValue(aSelectedItems[0].getTitle());
                        that.oGModel.setProperty(
                            "/SelectednewProd",
                            aSelectedItems[0].getTitle()
                        );
                    }
                    var oCreateModel = that._onCreateDialog.getModel("createModel");
                    oCreateModel.setProperty("/LOCATION_SELECTED", true);
                    oCreateModel.setProperty("/REF_PROD_SELECTED", true);
                    that._evaluateCreatePermission();
 
                } else if (sId.includes("className")) {

                    // that.oClassName = that.byId("idClassname");
                    // aSelectedItems = oEvent.getParameter("selectedItems");
                    aSelectedItems = oEvent.getParameter("selectedItems")[0].getBindingContext().getProperty();

                    var count = 0;
                    if (that.Characs.length) {
                        for (var i = 0; i < that.Characs.length; i++) {
                            if (that.Characs[i].CLASS_NAME === aSelectedItems.CLASS_NAME &&
                                that.Characs[i].CHAR_NAME === aSelectedItems.CHAR_NAME &&
                                that.Characs[i].CHAR_VALUE === aSelectedItems.CHAR_VALUE) {
                                count = count + 1;
                            }
                        }
                    }
                    if (count === 0) {
                        //   this.oData = {
                        var oData1 = {
                            "CLASS_NAME": aSelectedItems.CLASS_NAME,
                            "CLASS_NUM": aSelectedItems.CLASS_NUM,
                            "CHAR_NAME": aSelectedItems.CHAR_NAME,
                            "CHAR_NUM": aSelectedItems.CHAR_NUM,
                            "CHAR_VALUE": aSelectedItems.CHAR_VALUE,
                            "CHARVAL_NUM": aSelectedItems.CHARVAL_NUM
                        };
                        // Add entry to the table model
                        //  that.aData.push(oData1);
                        var aStoreeData = [];
                        aStoreeData = that.Characs;
                        //  aStoreeData
                        aStoreeData.push(oData1)
                        function removeDuplicate(array, key) {
                            var check = new Set();
                            return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                        }
                        var oDup = removeDuplicate(aStoreeData, 'CHAR_VALUE',);
                        that.ListModel.setData({
                            results: oDup
                        });
                        that.emptyModel.setData({ results: [] });
                        sap.ui.getCore().byId("idCharListPPT").setModel(that.ListModel);

                    } else {
                        MessageToast.show("Selected characteristics already added");
                    }
                }

                that.handleClose(oEvent);
            },

            ProdData: function () {
                sap.ui.core.BusyIndicator.show();
                that.oPrData = [];
                // Calling service to get the Product data
                // var topCount = that.oGModel.getProperty("/MaxCount");
                // this.getOwnerComponent().getModel("BModel").read("/getLocProdDet", {
                //     filters: [
                //         new Filter(
                //             "LOCATION_ID",
                //             FilterOperator.EQ,
                //             sap.ui.getCore().byId("idlocPPT").getValue()
                //         ),
                //     ],
                //     urlParameters: {
                //         "$skip": that.skip,
                //         "$top": topCount
                //     },
                //     success: function (oData) {
                //         sap.ui.core.BusyIndicator.hide();
                //         if (topCount == oData.results.length) {
                //             that.skip += parseInt(topCount);
                //             that.oPrData = that.oPrData.concat(oData.results);
                //             that.ProdData();
                //         } else {
                //             that.skip = 0;
                // that.oPrData = that.oPrData.concat(oData.results);
                that.oPrData = that.data.filter(id => id.DEMAND_LOC === sap.ui.getCore().byId("idlocPPT").getValue());
                that.oPrData = that.oPrData.sort((a, b) => a.REF_PRODID.localeCompare(b.PRODUCT_ID, undefined, { numeric: true, sensitivity: 'base' }));
                that.oPrData = that.removeDuplicate(that.oPrData, 'REF_PRODID');
                that.prodModel.setData({ resultsProd: that.oPrData });
                that.oProdList.setModel(that.prodModel);
                sap.ui.core.BusyIndicator.hide();
                //         }
                //     },
                //     error: function (oData, error) {
                //         sap.ui.core.BusyIndicator.hide();
                //         MessageToast.show("error");
                //     },
                // });

            },

            handleClose: function (oEvent) {
                var sId = oEvent.getParameter("id");
                // this.byId("ProdListPPT").removeSelections();
                // Location Dialog
                if (sId.includes("Loc")) {
                    that._oCore
                        .byId(this._valueHelpDialogLoc.getId() + "-searchField")
                        .setValue("");
                    if (that.oLocList.getBinding("items")) {
                        that.oLocList.getBinding("items").filter([]);
                    }
                    // Product Dialog
                } else if (sId.includes("prod")) {
                    that._oCore
                        .byId(this._valueHelpDialogProd.getId() + "-searchField")
                        .setValue("");
                    if (that.oProdList.getBinding("items")) {
                        that.oProdList.getBinding("items").filter([]);
                    }
                } else if (sId.includes("className")) {
                    that._oCore
                        .byId(this._valueHelpDialogclassName.getId() + "-searchField")
                        .setValue("");
                    if (that.oClassnameList.getBinding("items")) {
                        that.oClassnameList.getBinding("items").filter([]);
                    }
                }

            },

            onCloseProd: function () {
                // Reset characteristic data when dialog is closed without saving
                that.aData = [];
                that.emptyModel = new JSONModel();
                that.emptyModel.setData({
                    results: []
                });
                that.byId("idSearchPPT").setValue("")
                sap.ui.getCore().byId("idCharListPPT").setModel(that.emptyModel)
                // that.getData()
                that.onAfterRendering()
                that._onCreateDialog.close();
            },

            getCharData: function () {
                var sSelProd = oGModel.getProperty("/Prod"),
                    sSelrefProd = oGModel.getProperty("/refProd"),
                    sSelLoc = oGModel.getProperty("/Loc");
                that.getOwnerComponent().getModel("BModel").read("/getPartialChar", {
                    filters: [
                        new Filter("PRODUCT_ID", FilterOperator.EQ, sSelProd),
                        new Filter("REF_PRODID", FilterOperator.EQ, sSelrefProd),
                        new Filter("LOCATION_ID", FilterOperator.EQ, sSelLoc)
                    ],
                    success: function (oData) {
                        that.ListModel.setData({
                            results: oData.results
                        });
                        sap.ui.getCore().byId("idCharListPPT").setModel(that.ListModel);

                        var listCharData = oData.results;

                        if (listCharData.length) {
                            for (var j = 0; j < listCharData.length; j++) {
                                that.oData = {
                                    "CLASS_NAME": listCharData[j].CLASS_NAME,
                                    "CLASS_NUM": listCharData[j].CLASS_NUM,
                                    "CHAR_NAME": listCharData[j].CHAR_NAME,
                                    "CHAR_NUM": listCharData[j].CHAR_NUM,
                                    "CHAR_VALUE": listCharData[j].CHAR_VALUE,
                                    "CHARVAL_NUM": listCharData[j].CHARVAL_NUM
                                }
                                that.aData.push(that.oData);
                            }
                        }
                        that.charData();
                    },
                    error: function () {
                        MessageToast.show("Failed to get data");
                    },
                });

            },
            onCharDel: function (oEvent) {
                var oContext = oEvent.getSource().getBindingContext();

                if (oContext) {
                    var iIndex = parseInt(oContext.getPath().split("/").pop());
                    var aData = this.ListModel.getProperty("/results");
                    that.Characs.splice(iIndex, 1)
                    aData.splice(iIndex, 1); // remove the item

                    this.ListModel.setProperty("/results", aData); // update the model
                } else {
                    console.error("Binding context not found for delete action.");
                }
            },
            onProdSave: function (oEvent) {
                var oLoc = sap.ui.getCore().byId("idlocPPT").getValue(),
                    oRefProd = sap.ui.getCore().byId("idrefprodPPT").getValue(),
                    oProdDesc = sap.ui.getCore().byId("idProdDescPPT").getValue(),
                    oProd = sap.ui.getCore().byId("idProdPPT").getValue(),
                    oFlag = oGModel.getProperty("/sFlag");

                if (oRefProd === oProd) {
                    MessageToast.show(
                        "Reference product and new product can not be same"
                    );
                } else {
                    sap.ui.core.BusyIndicator.show();
                    that.getOwnerComponent().getModel("BModel").callFunction("/maintainPartialProd", {
                        method: "GET",
                        urlParameters: {
                            LOCATION_ID: oLoc,
                            PRODUCT_ID: oProd,
                            PROD_DESC: oProdDesc,
                            REF_PRODID: oRefProd,
                            FLAG: oFlag,
                        },
                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            //   if (oFlag === "C") {
                            //     MessageToast.show("Partial product created successfully");
                            //   } else {
                            //     MessageToast.show("Successfully updated the product");
                            //   }

                            that.createChar();
                            //that.createIBPProd();

                        },
                        error: function (oData) {
                            MessageToast.show("Failed to create /update the product");
                            sap.ui.core.BusyIndicator.hide();
                        },
                    });
                }
            },

            onReset: function () {
                var oFCL = this.oView.getParent().getParent();
                oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
                that.byId("idSearchPPT").setValue("")
                // that.byId("VCount").setVisible(false)
                that.onLocS()
                // that.byId("ProdListPPT").setSelectedItems = []
            },

            handleSearch1: function (oEvent) {
                var sQuery =
                    oEvent.getParameter("value") || oEvent.getParameter("newValue"),
                    sId = oEvent.getParameter("id"),
                    oFilters = [];
                // Check if search filter is to be applied
                sQuery = sQuery ? sQuery.trim() : "";
                if (sId.includes("idSearchPPT")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
                                    new Filter("REF_PRODID", FilterOperator.Contains, sQuery),
                                    new Filter("PRODUCT_ID", FilterOperator.Contains, sQuery),
                                    new Filter("PROD_DESC", FilterOperator.Contains, sQuery),
                                ],
                                and: false,
                            })
                        );
                    }
                    that.oList.getBinding("rows").filter(oFilters);
                    var iParList = that.oList.getBinding("rows").filter(oFilters).aIndices.length
                    that.byId("TitlePPT").setText("Partial Products" + "  " + "(" + (iParList) + ")")
                }
            },

            handleSearch: function (oEvent) {
                var sQuery =
                    oEvent.getParameter("value") || oEvent.getParameter("newValue"),
                    sId = oEvent.getParameter("id"),
                    oFilters = [];
                // Check if search filter is to be applied
                sQuery = sQuery ? sQuery.trim() : "";
                // Location
                if (sId.includes("LocSlctListPPT")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("DEMAND_LOC", FilterOperator.Contains, sQuery),
                                    new Filter("DEMAND_DESC", FilterOperator.Contains, sQuery),
                                ],
                                and: false,
                            })
                        );
                    }
                    that.oLocList.getBinding("items").filter(oFilters);
                    // Product
                } else if (sId.includes("prodSlctList")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("REF_PRODID", FilterOperator.Contains, sQuery),
                                    new Filter("REFPROD_DESC", FilterOperator.Contains, sQuery),
                                ],
                                and: false,
                            })
                        );
                    }
                    that.oProdList.getBinding("items").filter(oFilters);
                    // Class
                } else if (sId.includes("className")) {
                    if (sQuery !== "") {
                        oFilters.push(
                            new Filter({
                                filters: [
                                    new Filter("CLASS_NAME", FilterOperator.Contains, sQuery),
                                    // new Filter("CLASS_NUM", FilterOperator.Contains, sQuery),
                                    new Filter("CHAR_NAME", FilterOperator.Contains, sQuery),
                                    new Filter("CHAR_VALUE", FilterOperator.Contains, sQuery),
                                ],
                                and: false,
                            })
                        );
                    }
                    that.oClassnameList.getBinding("items").filter(oFilters);
                }
            },

            createChar: function () {
                var oEntry = {
                    PRODCHAR: [],
                },
                    vRuleslist;
                var aData = that.ListModel.getData().results;
                var oFlag = oGModel.getProperty("/sFlag");
                for (var i = 0; i < aData.length; i++) {

                    vRuleslist = {
                        PRODUCT_ID: sap.ui.getCore().byId("idProdPPT").getValue(),
                        LOCATION_ID: sap.ui.getCore().byId("idlocPPT").getValue(),
                        CLASS_NUM: aData[i].CLASS_NUM,
                        CHAR_NUM: aData[i].CHAR_NUM,
                        CHARVAL_NUM: aData[i].CHARVAL_NUM,
                        CHAR_VALUE: aData[i].CHAR_VALUE,
                    };
                    oEntry.PRODCHAR.push(vRuleslist);
                }

                that.getOwnerComponent().getModel("BModel").callFunction("/maintainPartialProdChar", {
                    method: "GET",
                    urlParameters: {
                        FLAG: oFlag,
                        PRODCHAR: JSON.stringify(oEntry.PRODCHAR)
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Partial product created/updated successfully");
                        that.onCloseProd();
                        that.getLocProd()
                        that.onReset()

                        // that.onBack();
                    },
                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        sap.m.MessageToast.show("Error");
                        //  that.onBack();
                    },
                });
            },

            onProdeDel: function (oEvent) {
                // Getting the selected product to delete

                var oItem = oEvent.getSource().getBindingContext().getObject()
                var oLoc = oItem.LOCATION_ID,
                    oProd = oItem.PRODUCT_ID,
                    oRefProd = oItem.REF_PRODID;
                // Getting the conformation popup before deleting
                var sText =
                    "Do you want to delete the selected product" +
                    " - " +
                    oProd +
                    " - " +
                    "Please confirm";
                var oDialog = new sap.m.Dialog({
                    title: "Confirmation",
                    type: sap.m.DialogType.Message,
                    state: sap.ui.core.ValueState.Warning,
                    content: new sap.m.Text({
                        text: sText
                    }),
                    beginButton: new sap.m.Button({
                        text: "Yes",
                        type: sap.m.ButtonType.Reject,
                        press: function () {
                            sap.ui.core.BusyIndicator.show();

                            that.getOwnerComponent().getModel("BModel").callFunction("/maintainPartialProd", {
                                method: "GET",
                                urlParameters: {
                                    LOCATION_ID: oLoc,
                                    REF_PRODID: oRefProd,
                                    PRODUCT_ID: oProd,
                                    PROD_DESC: "",
                                    FLAG: "D"
                                },
                                success: function () {
                                    sap.ui.core.BusyIndicator.hide();
                                    MessageToast.show("Product deleted successfully");
                                    oDialog.close();
                                    // that.getData();
                                    const oTable = that.oList;
                                    const oModel = oTable.getModel();

                                    let aData = oModel.getProperty("/results");

                                    aData = aData.filter(item =>
                                        !(item.LOCATION_ID === oLoc &&
                                            item.REF_PRODID === oRefProd &&
                                            item.PRODUCT_ID === oProd)
                                    );

                                    oModel.setProperty("/results", aData);
                                },
                                error: function () {
                                    sap.ui.core.BusyIndicator.hide();
                                    MessageToast.show("Failed to delete product");
                                }
                            });
                        }
                    }),
                    endButton: new sap.m.Button({
                        text: "No",
                        press: function () {
                            oDialog.close();
                        }
                    }),
                    afterClose: function () {
                        oDialog.destroy();
                    }
                });
                oDialog.open();
            },

            charData: function () {
                var selectedItem = sap.ui.getCore().byId("idrefprodPPT").getValue()
                var data = {
                    PRODUCT_ID: selectedItem
                },
                    finalData = [];
                finalData.push(data)
                that.getOwnerComponent().getModel("BModel").callFunction("/getProductCharVal", {
                    method: "GET",
                    urlParameters: {
                        Flag: "X",
                        PRODATA: JSON.stringify(finalData)
                    },
                    success: function (oData) {
                        sap.ui.core.BusyIndicator.hide();
                        oData.results = JSON.parse(oData.getProductCharVal)
                        if (oData.results.length === 0) {
                            MessageToast.show("No characteristics available for the selected product");
                        }
                        else {
                            that.productChar = oData.results;
                            // that.AvailChars = that.removeDuplicate(that.productChar, 'CHAR_NAME');
                            // function removeDuplicate(array, key) {
                            //     var check = new Set();
                            //     return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                            // }
                            that.AvailChars = Array.from(
                                new Map(
                                    that.productChar.map(item => [
                                        `${item.CHAR_NAME}_${item.CHAR_NUM}_${item.CHAR_VALUE}`, // Create a unique key based on 3 keys
                                        item
                                    ])
                                ).values()
                            );
                            that.loadData()
                            // that.classnameModel.setData({
                            //     results:  that.AvailChars
                            // });
                            // that.oClassnameList.setModel(that.classnameModel);
                        }

                    },

                    error: function (error) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("error");
                    },

                })


            },

            loadData: function (skip, top) {
                var initData1 = {}, finlData1 = [];
                initData1 = {
                    PRODUCT_ID: sap.ui.getCore().byId("idrefprodPPT").getValue()
                };
                finlData1.push(initData1)
                this.getOwnerComponent().getModel("BModel").callFunction("/getProductCharVal", {
                    method: "GET",
                    urlParameters: {
                        Flag: "Y",
                        PRODATA: JSON.stringify(finlData1)
                    },
                    success: function (oData) {
                        that.selectedChars = [];
                        oData.results = JSON.parse(oData.getProductCharVal)
                        if (oData.results.length === 0) {
                        } else {
                            that.selectedChars = oData.results;
                            // let aDistinct = that.removeDuplicate(that.selectedChars, 'CHAR_NAME');
                            let aDistinct = Array.from(
                                new Map(
                                    that.selectedChars.map(item => [
                                        `${item.CHAR_NAME}_${item.CHAR_NUM}_${item.CHAR_VALUE}`, // Create a unique key based on 3 keys
                                        item
                                    ])
                                ).values()
                            );
                            var sCharSelectedItems = []
                            // var tableData = that.byId("ProdListPPT").getItems();

                            // if (that.oGModel3.getProperty("/flag") !== "X") {
                            for (var i = 0; i < that.AvailChars.length; i++) {
                                for (var k = 0; k < aDistinct.length; k++) {
                                    if (that.AvailChars[i].PRODUCT_ID === aDistinct[k].PRODUCT_ID
                                        && that.AvailChars[i].CHAR_NAME === aDistinct[k].CHAR_NAME
                                        && that.AvailChars[i].CHAR_VALUE === aDistinct[k].CHAR_VALUE
                                        && that.AvailChars[i].CLASS_NAME === aDistinct[k].CLASS_NAME) {
                                        sCharSelectedItems.push(that.AvailChars[i])
                                        break;
                                    }
                                }
                            }
                            that.classnameModel.setData({
                                results: sCharSelectedItems
                            });
                            that.oClassnameList.setModel(that.classnameModel);
                        }
                    },
                    error: function (oError) {
                        sap.ui.core.BusyIndicator.hide();
                        MessageToast.show("Failed to get data");
                    }
                });
            },

            removeDuplicate: function (array, key) {
                var check = new Set();
                return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
            },
            filterCheck: function (allD) {
                that.item = allD.filter(function (ele) {
                    return ele.CONFIGPROD_CHK != "X"
                });

            },
            onCloseDetailPage: function () {
                var oFCL = this.oView.getParent().getParent();
                oFCL.setLayout(fioriLibrary.LayoutType.OneColumn);
            }
        });
    });

