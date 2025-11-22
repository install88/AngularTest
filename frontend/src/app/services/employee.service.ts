import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../models/employee.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = 'http://localhost:8080/api/employees';

  constructor(
    private http: HttpClient,
    private ngZone: NgZone
  ) { }

  getEmployeesWithHttpClient(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  getEmployeesWithFetchRaw(): Observable<Employee[]> {
    return new Observable<Employee[]>(subscriber => {
      this.ngZone.runOutsideAngular(() => {
        fetch(this.apiUrl)
          .then(response => response.json())
          .then(data => {
            console.log('[FetchRaw] Data received, but callback is outside NgZone');
            subscriber.next(data);
            subscriber.complete();
          })
          .catch(error => {
            subscriber.error(error);
          });
      });
    });
  }

  getEmployeesWithFetchFixed(): Observable<Employee[]> {
    return new Observable<Employee[]>(subscriber => {
      fetch(this.apiUrl)
        .then(response => response.json())
        .then(data => {
          this.ngZone.run(() => {
            console.log('[FetchFixed] Data received and running inside NgZone');
            subscriber.next(data);
            subscriber.complete();
          });
        })
        .catch(error => {
          this.ngZone.run(() => {
            subscriber.error(error);
          });
        });
    });
  }
}
