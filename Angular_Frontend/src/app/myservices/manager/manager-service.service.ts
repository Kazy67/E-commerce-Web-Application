import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Employee } from '../../pages/myPages/manager/register-employee';
import { AuthServiceService } from '../auth/auth-service.service';
import { Observable } from 'rxjs';
import { EmployeeInfoDto } from '../../pages/myPages/manager/employees.component';
import { EmployeePromotionDto } from '../../pages/myPages/manager/promote-employee.component';
import { CreateMeetingDto } from '../../pages/myPages/manager/create-meeting.component';
import { ActivityViewDto } from '../../pages/myPages/manager/activities.component';

@Injectable({
  providedIn: 'root'
})
export class ManagerServiceService {

  constructor(private http: HttpClient, private authService: AuthServiceService) { }

  baseUrl: string = 'https://localhost:7087/Manager';

  getAuthorizationHeaders(): HttpHeaders{
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization' : `Bearer ${token}`
    });
  }

  registerEmployee(employeeForm: Employee): Observable<any>{
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/create-employee`, employeeForm, {headers});
  }

  getAllEmployees(): Observable<EmployeeInfoDto[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<EmployeeInfoDto[]>(`${this.baseUrl}/get-all-employees`, { headers });
  }

  inActivateEmployee(employeeId: string): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/inactive-employee/?employeeId=${employeeId}`, {}, { headers });
  }

  getEmployeeById(employeeId: string): Observable<EmployeeInfoDto> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<EmployeeInfoDto>(`${this.baseUrl}/get-employee-by-id/?employeeId=${employeeId}`, { headers });
  }

  promoteEmployee(promotionDto: EmployeePromotionDto): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/promote-employee`, promotionDto, { headers });
  }

  createMeeting(meetingData: CreateMeetingDto): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/create-meeting`, meetingData, { headers });
  }

  getActivitiesByDate(date: string): Observable<ActivityViewDto[]> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<ActivityViewDto[]>(`${this.baseUrl}/get-activities-by-date?date=${date}`, { headers });
  }

  markActivityAsReviewed(activityId: string): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/mark-activity-as-reviewed?activityId=${activityId}`, {}, { headers });
  }

  markAllActivitiesAsReviewed(activityIds: string[]): Observable<any> {
    const headers = this.getAuthorizationHeaders();
    return this.http.post(`${this.baseUrl}/mark-all-activities-as-reviewed`,  activityIds , { headers });
  }

}
