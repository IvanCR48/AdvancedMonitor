package com.monitor.advancedmonitor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AdvancedMonitorApplication {

	public static void main(String[] args) {
		SpringApplication.run(AdvancedMonitorApplication.class, args);
	}

}
