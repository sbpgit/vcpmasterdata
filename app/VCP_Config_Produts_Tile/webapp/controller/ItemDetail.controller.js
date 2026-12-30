sap.ui.define(
  [
    "vcpconfigprod/controller/BaseController",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/Device",
    "sap/ui/core/Fragment",
    "sap/f/library",
  ],
  function (
    BaseController,
    MessageToast,
    MessageBox,
    JSONModel,
    Filter,
    FilterOperator,
    Device,
    Fragment,
    fioriLibrary
  ) {
    "use strict";
    var that;

    return BaseController.extend("vcpconfigprod.controller.ItemDetail", {
      onInit: function () {
        that = this
        this.oCharModel = new JSONModel();
        that.oGModel = that.getOwnerComponent().getModel("oGModel");
        this.skip = 0;
        that.classresults = [];
        that.calculateDynamicRowCount()

      },
      getRowHighlight: function (FACTORY_LOC, DEMAND_LOC) {

        if (FACTORY_LOC === true) {
          return "Information";   // 🔵 Blue
        }

        if (DEMAND_LOC === true) {
          return "Success";       // 🟢 Green
        }

        return "None";
      },
      calculateDynamicRowCount: function () {
        const oTable = this.getView().byId("classTreeTable");

        if (!oTable) return;
        const HEADER_HEIGHT = 230;
        const ROW_HEIGHT = 40;

        const screenHeight = window.innerHeight;
        const availableHeight = screenHeight - HEADER_HEIGHT;

        const rowCount = Math.floor(availableHeight / ROW_HEIGHT);

        oTable.setVisibleRowCount(rowCount);
      },
      _onRouteMatched: function () {

        const oGModel = that.getView().getModel("oGModel");
        const productId = oGModel.getProperty("/prdId");
        const productDesc = oGModel.getProperty("/prodDesc")
        var AcsNode = oGModel.getProperty("/AcsNode")



        // that.byId("idDetailPrdText").setText(productId);
        that.byId("idDetailPrdDesc").setText(productDesc)

        that.byId("idDetailAcsText").setText(AcsNode)
        // that.byId("idHeaderIdentifier").setText(
        //   productId + "\nACCESS NODE : " + AcsNode
        // );



        var topCount = oGModel.getProperty("/MaxCount");
        let getClass = that.getOwnerComponent().getModel('FClassModels').getData();


        let { PRODUCT_ID, CLASS_NAME } = getClass.class[0];

        getClass.class.sort((a, b) => a.CLASS_DESC.localeCompare(b.CLASS_DESC))

        let cModel = new sap.ui.model.json.JSONModel({
          items: getClass.class
        })

        that.byId("ClassNavList").setModel(cModel)
        that.byId("ClassNavList").setSelectedItem(that.byId("ClassNavList").getItems()[0])
        that.getSelectedClassData()

        var aLoc = oGModel.getProperty("/aLoc");
        // that.getfacLoc();
        that.getOwnerComponent().getModel("BModel").read("/getfactorylocdesc", {
          urlParameters: {
            "$select": "FACTORY_LOC,DEMAND_LOC"
          },
          success: function (oData) {
            var aRes = oData.results;
            if (aLoc) {
              aLoc.forEach((e) => {
                e.FACTORY_LOC = false;
                e.DEMAND_LOC = false;
                aRes.forEach((t) => {
                  if (e.LOCATION_ID === t.FACTORY_LOC) {
                    e.FACTORY_LOC = true;
                  }
                  if (e.LOCATION_ID === t.DEMAND_LOC) {
                    e.DEMAND_LOC = true;
                  }
                });
                if (e.FACTORY_LOC && e.DEMAND_LOC) {
                  e.DEMAND_LOC = false;
                }
              });
            }
            var keys = ["LOCATION_ID", "LOCATION_DESC"];
            aLoc = that.removeDuplicatemultiple2(aLoc, keys);
            var oModel = new JSONModel();
            oModel.setData({ aItems: aLoc });
            that.byId("LocTableCPC1").setModel(oModel);
            that.byId("idDetailPrdText").setText("Manfacturing location 🔵  | Demand Location 🟢 ");
            that.getOwnerComponent().getModel("BModel").read("/genPartialProd", {
              urlParameters: {
                "$filter": `REF_PRODID eq '${PRODUCT_ID}' and CONFIGPROD_CHK ne 'X'`
              },
              success: function (oData) {
                function removeProdDuplicate(array, key) {
                  var check = new Set();
                  return array.filter(obj => !check.has(obj[key]) && check.add(obj[key]));
                }
                var oProdu = removeProdDuplicate(oData.results, 'PRODUCT_ID');
                let ProdListModel = new sap.ui.model.json.JSONModel({
                  results: oProdu
                })
                that.byId("LocTableCiPC1").setModel(ProdListModel);
                if (that.byId("TabName").getSelectedKey() == "BOM") {
                  //  sap.ui.controller("vcpconfigprod.controller.BillofMat").onAfterRendering();
                }
              },
              error: function (oData, error) {
                MessageToast.show("error");
              },
            });

          },
          error: function (oData, error) {
            MessageToast.show("error");
          },
        });
        // this.oCharModel.setData({ classresults: [] });
        // this.byId("charListCPC").setModel(this.oCharModel);

        if (!productId) {
          MessageToast.show("No product selected. Please navigate from product list.");
          return;
        }

        // Reset for reload
        this.skip = 0;
        // that.byId("DetailSearchCPC").setValue("");

        // that.loadData();
      },
      handleFullScreen: function () {
        var oFCL = this.getView().getParent().getParent();
        if (oFCL && oFCL.isA("sap.f.FlexibleColumnLayout")) {
          if (oFCL.getLayout() == "MidColumnFullScreen") {
            oFCL.setLayout(sap.f.LayoutType.TwoColumnsMidExpanded);
          } else {
            oFCL.setLayout(sap.f.LayoutType.MidColumnFullScreen);
          }
        }
      },
      onCloseDetailPage: function () {
        var oFCL = this.oView.getParent().getParent();
        oFCL.setLayout(sap.f.LayoutType.StartColumnFullScreen)
      },
      getSelectedClassData: function () {
        const oGModel = this.getOwnerComponent().getModel("oGModel");

        var topCount = that.oGModel.getProperty("/MaxCount");
        var Litmes = that.byId("ClassNavList").getItems()
        Litmes = Litmes.map(e => e.getBindingContext().getObject().CLASS_NAME);
        // Litmes =  Litmes.map(k=> `CLASS_NAME eq ${k}`).join(" or ");
        // Litmes =  ` (${Litmes})`
        Litmes = `(${Litmes.map(k => `CLASS_NAME eq '${k}'`).join(" or ")})`;


        // let { CLASS_NAME } = that.byId("ClassNavList").getSelectedItem().getBindingContext().getObject()


        this.getModel("BModel").read("/getClassChar", {
          urlParameters: {
            "$filter": Litmes,
            "$skip": this.skip,
            "$top": topCount

          },
          success: (oData) => {

            if (topCount == oData.results.length) {
              that.skip += parseInt(topCount);
              that.classresults = that.classresults.concat(oData.results);
              that.getSelectedClassData();
            }
            else {
              that.skip = 0;
              that.classresults = []
              that.classresults = that.classresults.concat(oData.results);
              this.oCharModel.setData({ classresults: oData.results });
              let TreeStructure = that.buildTreeData(oData.results)
              // const oModel = new JSONModel(TreeStructure);
              // this.byId("classTreeTable").setModel(oModel);
              // var oModel = new sap.ui.model.json.JSONModel(oTreeData);
              // this.byId("classTree").setModel(oModel);
              sap.ui.core.BusyIndicator.hide();
            }

          },
          error: () => {
            MessageToast.show("Failed to get data");
          },
        });

      },

      // buildTreeData: function (aFlatData) {
      //   var sClass = that.byId("ClassNavList").getItems()
      //   sClass = sClass.map(t => t.getBindingContext().getObject().CLASS_NAME)
      //   let dClass = that.byId("ClassNavList").getItems().map(t => t.getBindingContext().getObject().CLASS_DESC)

      //   const mGrouped = {};

      //   aFlatData.forEach(item => {
      //     const key = item.CHAR_NUM;

      //     if (!mGrouped[key]) {
      //       mGrouped[key] = {
      //         name: item.CHAR_NAME,
      //         num: item.CHAR_NUM,
      //         desc: item.CHAR_DESC,
      //         Nclass: item.CLASS_NAME,


      //         children: []
      //       };
      //     }
      //     mGrouped[key].children.push({
      //       name: "",
      //       Cnum: item.CHARVAL_NUM ?? 'No Char Value',
      //       Cdesc: item.CHARVAL_DESC ?? 'No Char Desc'
      //     });
      //   });
      //   that.aTreeData = [];
      //   sClass.forEach((cls, index) => {
      //     const children = Object.values(mGrouped).filter(k => k.Nclass === cls);
      //     if (children.length) {
      //       that.aTreeData.push({
      //         class: cls,
      //         dClass: dClass[index],
      //         children: children
      //       });
      //     }
      //   });
      //   var oModel = new sap.ui.model.json.JSONModel();
      //   oModel.setData(that.aTreeData);
      //   that.byId("classTreeTable").setModel(oModel);
      //   // this.byId("classTreeTable").expandToLevel(2);

      // },



    
   

      // 30-12-2026 function added
      buildTreeData: function (aFlatData) {

        const mGrouped = {};

        // Step 1: Group data by CLASS_NAME
        aFlatData.forEach(item => {

          const classKey = item.CLASS_NAME;
          const charKey = item.CHAR_NUM;

          if (!mGrouped[classKey]) {
            mGrouped[classKey] = {
              class: classKey,
              dClass: item.CLASS_DESC,
              characteristics: {}
            };
          }

          // Step 2: Group characteristics inside each class
          if (!mGrouped[classKey].characteristics[charKey]) {
            mGrouped[classKey].characteristics[charKey] = {
              name: item.CHAR_NAME,
              num: item.CHAR_NUM,
              desc: item.CHAR_DESC,
              Nclass: item.CLASS_NAME,
              children: []
            };
          }

          // Step 3: Add characteristic values
          mGrouped[classKey].characteristics[charKey].children.push({
            name: "",
            Cnum: item.CHARVAL_NUM ?? "No Char Value",
            Cdesc: item.CHARVAL_DESC ?? "No Char Desc"
          });

        });

        // Step 4: Build final tree structure
        that.aTreeData = Object.values(mGrouped).map(cls => ({
          class: cls.class,
          dClass: cls.dClass,
          children: Object.values(cls.characteristics)
        }));

        // Step 5: Bind JSON Model
        var oModel = new sap.ui.model.json.JSONModel();
        oModel.setData(that.aTreeData);

        that.byId("classTreeTable").setModel(oModel);

      },


      onBindTreeItem: function (getClass) {
        var oTreeData = [];
        var aReadPromises = [];
        getClass.forEach(({ CLASS_NAME }) => {
          const pRead = new Promise((resolve, reject) => {
            this.getModel("BModel").read("/getClassChar", {
              urlParameters: {
                "$filter": `CLASS_NAME eq '${CLASS_NAME}'`
              },
              success: (oData) => {
                // ✅ Build tree structure for this CLASS
                const oClassMap = {};

                oData.results.forEach((item) => {
                  const sClassName = item.CLASS_NAME;
                  const sCharName = item.CHAR_NAME;

                  // Initialize Class Node
                  if (!oClassMap[sClassName]) {
                    oClassMap[sClassName] = {
                      name: item.CLASS_NAME,
                      num: item.CLASS_NUM,
                      desc: item.CLASS_DESC,
                      type: "CLASS",
                      children: []
                    };
                  }

                  const oClassNode = oClassMap[sClassName];

                  // Find or Create Characteristic Node
                  let oCharNode = oClassNode.children.find(child => child.name === sCharName);
                  if (!oCharNode) {
                    oCharNode = {
                      name: item.CHAR_NAME,
                      num: item.CHAR_NUM,
                      desc: item.CHAR_DESC,
                      type: "CHAR_NAME",
                      children: []
                    };
                    oClassNode.children.push(oCharNode);
                  }

                  // Add Characteristic Value Node
                  oCharNode.children.push({
                    name: item.CHAR_VALUE,
                    num: item.CHARVAL_NUM,
                    desc: item.CHARVAL_DESC,
                    type: "CHAR_VALUE",
                    children: [] // important for TreeTable hierarchy
                  });
                });

                // Convert map to array
                const aClassNodes = Object.values(oClassMap);
                resolve(aClassNodes);
              },
              error: (err) => {
                console.error("Read failed:", err);
                reject(err);
              }
            });
          });

          aReadPromises.push(pRead);
        });

        // ✅ Wait for all async reads to complete
        Promise.all(aReadPromises)
          .then((aResults) => {
            const oTreeData = aResults.flat();
            const oModel = new JSONModel(oTreeData);
            this.byId("classTreeTable").setModel(oModel);
          })
          .catch(() => {
            MessageToast.show("Failed to load classification data");
          })
          .finally(() => {

          });
      },
      loadData: function () {
        const oGModel = this.getOwnerComponent().getModel("oGModel");
        const oClassName = oGModel.getProperty("/className");

        that.loadArray = [];
        sap.ui.core.BusyIndicator.show();
        this.getModel("BModel").read("/getClassChar", {
          filters: [new Filter("CLASS_NAME", FilterOperator.EQ, oClassName)],
          urlParameters: {
            "$skip": this.skip,
            "$top": topCount,
          },
          success: (oData) => {
            if (topCount == oData.results.length) {
              this.skip += parseInt(topCount);
              that.loadArray = that.loadArray.concat(oData.results);
              this.loadData();
            } else {
              this.skip = 0;
              that.loadArray = that.loadArray.concat(oData.results);
              this.oCharModel.setData({ classresults: that.loadArray });
              this.byId("charListCPC").setModel(this.oCharModel);
              sap.ui.core.BusyIndicator.hide();
            }
          },
          error: () => {
            MessageToast.show("Failed to get data");
          },
        });
      },

      onDetailSearch: function (oEvent) {
        var sQuery = oEvent.getSource().getValue() || "";
        var oFilters = [];
        var oGModel = this.getOwnerComponent().getModel("oGModel");
        var oClassName = oGModel.getProperty("/className");

        sap.ui.core.BusyIndicator.show();

        if (sQuery !== "") {
          sQuery = sQuery.toUpperCase();
          oFilters.push(
            new Filter({
              filters: [
                new Filter("CHAR_NAME", FilterOperator.Contains, sQuery),
                new Filter("CHAR_VALUE", FilterOperator.Contains, sQuery),
                new Filter("CHAR_DESC", FilterOperator.Contains, sQuery),
                new Filter("CHARVAL_DESC", FilterOperator.Contains, sQuery),
              ],
              and: false,
            }),
            new Filter("CLASS_NAME", FilterOperator.EQ, oClassName)
          );
        } else {
          oFilters.push(new Filter("CLASS_NAME", FilterOperator.EQ, oClassName));
        }

        this.getModel("BModel").read("/getClassChar", {
          filters: [oFilters],
          success: (oData) => {
            this.oCharModel.setData({ classresults: oData.results });
            this.byId("charListCPC").setModel(this.oCharModel);
            sap.ui.core.BusyIndicator.hide();
          },
          error: () => {
            sap.ui.core.BusyIndicator.hide();
            MessageToast.show("Failed to get data");
          },
        });
      },

      onTableScroll: function (oEvent) {
        if (oEvent.getParameters().reason !== "Change") {
          var oTable = oEvent.getSource();
          var iVisibleRows = oTable.getItems().length;
          var iTotalRows = oTable.getGrowingInfo().total;

          if (iVisibleRows >= iTotalRows) {
            this.loadData(iTotalRows, 1000);
          }
        }
      },

      removeDuplicatemultiple2: function (array, keys) {
        const filtered = array.filter(
          (s => o =>
            (k => !s.has(k) && s.add(k))(keys.map(k => o[k]).join("|"))
          )(new Set())
        );
        return filtered;
      },

      MoreProdDetails: function () {
        if (!this.MoreDialog) {
          this.MoreDialog = sap.ui.xmlfragment("vcpconfigprod.fragments.More", this);
          this.getView().addDependent(this.MoreDialog);
        }

        var oGModel = this.getOwnerComponent().getModel("oGModel");
        var aLoc = oGModel.getProperty("/aLoc");
        var keys = ["LOCATION_ID", "LOCATION_DESC"];
        aLoc = this.removeDuplicatemultiple2(aLoc, keys);

        var oModel = new JSONModel();
        oModel.setData({ aItems: aLoc });
        sap.ui.getCore().byId("LocTableCPC").setModel(oModel);
        this.MoreDialog.open();
      },

      onClose: function () {
        if (this.MoreDialog) {
          this.MoreDialog.close();
        }
      },

      onSearchForLoc: function (oEvent) {
        var sQuery = oEvent.getParameter("value") || oEvent.getParameter("newValue");
        var oFilters = [];

        if (sQuery !== "") {
          oFilters.push(
            new Filter({
              filters: [
                new Filter("LOCATION_ID", FilterOperator.Contains, sQuery),
                new Filter("LOCATION_DESC", FilterOperator.Contains, sQuery),
              ],
              and: false,
            })
          );
        }

        sap.ui.getCore().byId("LocTableCPC").getBinding("items").filter(oFilters);
      },

      onCloseDetailPage: function () {
        var oFCL = this.getView().getParent().getParent();
        if (oFCL && oFCL.isA("sap.f.FlexibleColumnLayout")) {
          oFCL.setLayout(fioriLibrary.LayoutType.OneColumn);
        }
      },
      // onClassSearch: function (oEvent) {
      //   var oEv = oEvent.mParameters.query.trim();
      //   var aFilteredTree = [];

      //   if (that.aTreeData.length > 0 && oEv != '') {
      //     var aFilteredTree = [];
      //     function filterAssembly(data, oEv) {
      //       let result = [];
      //       data.forEach(item => {
      //         let sText = oEv.toString().toUpperCase()
      //         if (item.class.toString().toUpperCase().trim().includes(sText) ) {
      //           result.push(item);
      //         }
      //         //  if(item.children.filter(e => e.name.toString().toUpperCase().trim() == (sText))){

      //         //   }

      //         if (item.children && item.children.length > 0) {
      //           result = result.concat(filterAssemblyChild(item.children, oEv));
      //           function filterAssemblyChild(data1, oEv) {
      //             data1.forEach(it => {
      //               let sText = oEv.toString().toUpperCase()
      //               if (it.name.toString().toUpperCase().trim().includes(sText)) {
      //                 result.push(item);
      //               }

      //             })

      //           }
      //         }
      //       });
      //       return result;
      //     }
      //     aFilteredTree = filterAssembly(that.aTreeData, oEv);
      //   }
      //   else {
      //     aFilteredTree = that.aTreeData;
      //   }
      //   sap.ui.core.BusyIndicator.hide();
      //  var oModel = new sap.ui.model.json.JSONModel();
      //   oModel.setData(aFilteredTree);
      //   that.byId("classTreeTable").setModel(oModel);
      //  that.byId("classTreeTable").setExpandFirstLevel()

      // },
      onClassSearch: function (oEvent) {
        var sQuery = oEvent.getParameter("query")?.toUpperCase().trim();
        let aFilteredTree = [];

        if (!sQuery) {
          aFilteredTree = this.aTreeData;
        } else {
          aFilteredTree = this.filterTree(this.aTreeData, sQuery);
        }

        var oModel = new sap.ui.model.json.JSONModel(aFilteredTree);
        var oTree = this.byId("classTreeTable");

        oTree.setModel(oModel);
        oTree.expandToLevel(3);
      },
      filterTree: function (aData, sQuery) {
        let aResult = [];

        aData.forEach(node => {
          var bMatch =
            (node.class && node.class.toUpperCase().includes(sQuery)) ||
            (node.name && node.name.toUpperCase().includes(sQuery)) ||
            (node.desc && node.desc.toUpperCase().includes(sQuery)) ||
            (node.num && node.num.toUpperCase().includes(sQuery));

          let aChildMatches = [];
          if (node.children) {
            aChildMatches = that.filterTree(node.children, sQuery);
          }

          if (bMatch || aChildMatches.length) {
            aResult.push({
              class: node.class,
              name: node.name,
              desc: node.desc,
              num: node.num,
              children: aChildMatches
            });
          }
        });
        return aResult;
      }
    });
  }
);


