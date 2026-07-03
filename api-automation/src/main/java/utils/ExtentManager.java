package utils;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;

public class ExtentManager {
    private static ExtentReports extentReports;

    public synchronized static ExtentReports getExtentReports() {
        if (extentReports == null) {
            extentReports = new ExtentReports();
            ExtentSparkReporter reporter = new ExtentSparkReporter("target/ExtentReport.html");
            reporter.config().setReportName("QA Platform API Test Report");
            extentReports.attachReporter(reporter);
            extentReports.setSystemInfo("Environment", "Local");
            extentReports.setSystemInfo("Author", "Auto QA");
        }
        return extentReports;
    }
}
