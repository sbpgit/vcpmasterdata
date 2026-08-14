sap.ui.define([
    "sap/ui/core/format/DateFormat" 
], function (DateFormat) {
    "use strict";
    return {
        formatDate: function (sDate) {
            if (sDate instanceof Date && !isNaN(sDate.getTime())) {
                // If sDate is already a valid Date object
                var oDateFormat = sap.ui.core.format.DateFormat.getInstance({ pattern: "dd/MM/yyyy" });
                return oDateFormat.format(sDate); // Format the Date object
            }
            
            // Handle other cases where sDate might be a string or invalid
            return ""; // Return an empty string if the date is not valid
        },
        
        // formatDate: function (sDate) {
        //     // If sDate is in the "/Date(...)/" format, convert it to a JavaScript Date object
        //     if (sDate) {
        //       var timestamp = sDate.replace("/Date(", "").replace(")/", "");
        //       var date = new Date(parseInt(timestamp));
              
        //       // Format the date (Example: "dd/MM/yyyy")
        //       var oDateFormat = DateFormat.getInstance({ pattern: "dd/MM/yyyy" });
        //       return oDateFormat.format(date);
        //     }
        //     return "";
        //   }, 
        getCount: function(results) {
            return results ? results.length : 0;
        }
        
    }
  
});