sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/Device",
    "sap/ui/model/json/JSONModel",
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Device, JSONModel) {
        "use strict";
        var that;
        return Controller.extend("vcpapp.vcpbommulti.controller.Home", {
            onInit: function () {
                that = this;
                this.bus = sap.ui.getCore().getEventBus();
                this.bus.subscribe(
                    "vcpapp.vcpbommulti",
                    "addBeginPage",
                    this.addBeginPage,
                    this
                );
                this.bus.subscribe(
                    "vcpapp.vcpbommulti",
                    "addDetailPage",
                    this.addDetailPage,
                    this
                );
                this.bus.subscribe("nav", "toBeginPage", this.toBeginPage, this);
                this.bus.subscribe("nav", "toDetailPage", this.toDetailPage, this);
                this.bus.subscribe("nav", "backToBegin", this.backToBegin, this);
                this.bus.subscribe("nav", "expandBegin", this.expandBegin, this);
                this.bus.subscribe("nav", "setDefault", this.setDefault, this);
                console.log("subscribe");
                this.oFlexibleColumnLayout = this.byId("fcl");
                this.getRouter()
                    .getRoute("Home")
                    .attachPatternMatched(this._onPatternMatched.bind(this));
                if (Device.system.phone) {
                    this.oFlexibleColumnLayout.setLayout(
                        sap.f.LayoutType.MidColumnFullScreen
                    );
                } else {
                    this.oFlexibleColumnLayout.setLayout(
                        sap.f.LayoutType.TwoColumnsMidExpanded
                    );
                }
                var oViewModel = new JSONModel({
                    expanded: true,
                    midExists: false,
                    busy: true,
                    delay: 0,
                });

                this.getView().setModel(oViewModel, "appView");

                if (Device.support.touch) {
                    Device.orientation.attachHandler(function () {
                        NotificationObj.onAfterRendering();
                        NotificationObj.iconWidth = 0;
                        NotificationObj.oldBeginColNoImgWidth = 0;
                        NotificationObj.newMidColumnWidth = 0;
                    });
                }
            },
            onAfterRendering: function () {
                // that.getView().byId("dtValidFrom").setValue('');
                // that.getView().byId("dtValidTO").setValue('');
            },
            getRouter: function () {
                return sap.ui.core.UIComponent.getRouterFor(this);
            },
            /**
           * Called when the URL matches pattern "Details"
           * @constructor
           */
            _onPatternMatched: function () {
                this.oFlexibleColumnLayout.setLayout(sap.f.LayoutType.OneColumn);
                var aPages = this.oFlexibleColumnLayout.getBeginColumnPages();
                /* If Begin page has already been added, navigate to it and call 'onAfterRendering' explicitly */
                if (aPages.length < 1) {
                    this.getOwnerComponent().runAsOwner(
                        function () {
                            this.masterView = sap.ui.view({
                                viewName: "vcpapp.vcpbommulti.view.ItemMaster",
                                type: "XML",
                            });
                            this.oFlexibleColumnLayout.addBeginColumnPage(this.masterView);
                        }.bind(this)
                    );
                } else {
                    this.oFlexibleColumnLayout.toBeginColumnPage(aPages[0]);
                    aPages[0].onAfterRendering();
                }
            },
            /**
             * To get the required detail page
             * @param {string} sChannel - Event channel
             * @param {string} sEvent - Event name
             * @param {object} oView - View to be displayed
             */
            toDetailPage: function (sChannel, sEvent, oView) {
                var aPages = this.oFlexibleColumnLayout.getMidColumnPages();
                for (var i = 0; i < aPages.length; i++) {
                    if (aPages[i].getProperty("viewName") === oView.viewName) {
                        this.oFlexibleColumnLayout.toMidColumnPage(
                            this.oFlexibleColumnLayout.getMidColumnPages()[i]
                        );
                        break;
                    }
                }
                this.oFlexibleColumnLayout.setLayout(
                    sap.f.LayoutType.TwoColumnsMidExpanded
                );
                /* Adding ItemDetail page */
                if (aPages.length < 1) {
                    this.getOwnerComponent().runAsOwner(
                        function () {
                            this.detailView = sap.ui.view({
                                viewName: "vcpapp.vcpbommulti.view.ItemDetail",
                                type: "XML",
                            });
                            this.oFlexibleColumnLayout.addMidColumnPage(this.detailView);
                        }.bind(this)
                    );
                } else {
                    this.oFlexibleColumnLayout.addMidColumnPage(aPages[0]);
                    aPages[0].onAfterRendering();
                }
            },
            /**
        * To initialize master page
        * @param {string} sChannel - Event channel
        * @param {string} sEvent - Event name
        * @param {object} oView - View to be displayed
        */
            toBeginPage: function (sChannel, sEvent, oView) {
                var aPages = this.oFlexibleColumnLayout.getBeginColumnPages();
                for (var i = 0; i < aPages.length; i++) {
                    if (aPages[i].getProperty("viewName") === oView.viewName) {
                        this.oFlexibleColumnLayout.toBeginColumnPage(
                            this.oFlexibleColumnLayout.getBeginColumnPages()[i]
                        );
                        break;
                    }
                }
            },
            setDefault: function () {
                // that.getView().byId("dtValidFrom").setValue('');
                // that.getView().byId("dtValidTO").setValue('');
                // that.getView().byId("asmbSearch").setValue('');
            },
            handleValidityChange: function () {
                var sValidFrom = "",
                    svalidTo = "",
                    sAsmb = "";
                that.bus.publish("nav", "dateChange", {
                    sValidFrom,
                    svalidTo,
                    sAsmb
                });

            },
            onSearchAsmb: function (value) {
                let sAsmb = value;
                that.bus.publish("nav", "SearchAsmb", {
                    sAsmb
                });
            },
            filterTree: function (flag) {
                // that.setDefault();
                if (flag == 'R') {
                    return that.handleValidityChange();
                }
                that.bus.publish("nav", "filterTreeData", {
                    flag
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
                    oStorage.put("nodeId", 59);
                    //Generate a  URL for the second application
                    var url = window.location.href.split('#')[0] + hash;
                    //Navigate to second app
                    sap.m.URLHelper.redirect(url, true);
                }
            },

            getCurrentDateInFormat() {
                var today = new Date();
                var year = today.getFullYear();
                var month = today.getMonth() + 1;
                month = month < 10 ? '0' + month : month; // Add leading zero if month is less than 10
                var day = today.getDate();
                day = day < 10 ? '0' + day : day; // Add leading zero if day is less than 10
                return year + '-' + month + '-' + day;
            }
        });
    });
