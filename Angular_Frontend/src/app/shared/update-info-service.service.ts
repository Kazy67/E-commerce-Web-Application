import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UpdateInfoServiceService {

  constructor() { }

  private addressUpdateSubject = new Subject<void>();
  addressUpdate$ = this.addressUpdateSubject.asObservable();

  private basketQuantitySubject = new Subject<void>();
  basketQuantity$ = this.basketQuantitySubject.asObservable();

  private notificationsCountSubject = new Subject<void>();
  notificationsCount$ = this.notificationsCountSubject.asObservable();

  notifyAddressUpdate() {
    this.addressUpdateSubject.next();
  }

  notifyBasketQuantityUpdate() {
    this.basketQuantitySubject.next();
  }

  notifyNotificationsCountUpdate() {
    this.notificationsCountSubject.next();
  }
}
