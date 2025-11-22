import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.css']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];

  constructor(private employeeService: EmployeeService) { }

  ngOnInit(): void {
    console.log('=== ngOnInit called ===');
    console.log('Initial page load will use Fetch RAW (NgZone issue demo)');
    this.loadDataWithFetchRaw();
    // this.loadDataWithHttpClient();
    // this.loadDataWithFetchFixed();
  }

  loadDataWithHttpClient(): void {
    console.log('\n=== Loading with HttpClient ===');
    this.employeeService.getEmployeesWithHttpClient().subscribe({
      next: (data) => {
        console.log('HttpClient data received:', data);
        console.log('HttpClient runs inside NgZone, view will update automatically');
        this.employees = data;
      },
      error: (error) => {
        console.error('HttpClient error:', error);
      }
    });
  }

  loadDataWithFetchRaw(): void {
    console.log('\n=== Loading with Fetch RAW ===');
    this.employeeService.getEmployeesWithFetchRaw().subscribe({
      next: (data) => {
        // import anular ngzone
        //ngzone 查詢這裡的callback變數是否有維護
        console.log('Fetch RAW data received:', data);
        console.log('employees array updated:', data.length, 'items');
        console.log('⚠️ BUT view will NOT update until you click a button (NgZone issue)!');
        this.employees = data;
      },
      error: (error) => {
        console.error('Fetch RAW error:', error);
      }
    });
  }

  loadDataWithFetchFixed(): void {
    console.log('\n=== Loading with Fetch FIXED ===');
    this.employeeService.getEmployeesWithFetchFixed().subscribe({
      next: (data) => {
        console.log('Fetch FIXED data received:', data);
        console.log('NgZone.run() ensures change detection runs, view will update');
        this.employees = data;
      },
      error: (error) => {
        console.error('Fetch FIXED error:', error);
      }
    });
  }

  testButton(): void {
    console.log('Test button clicked - this triggers change detection!');
    console.log('Current employees length:', this.employees.length);
  }
}
