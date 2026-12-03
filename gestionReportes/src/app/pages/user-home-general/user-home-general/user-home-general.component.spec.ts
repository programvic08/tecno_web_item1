import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserHomeGeneralComponent } from './user-home-general.component';

describe('UserHomeGeneralComponent', () => {
  let component: UserHomeGeneralComponent;
  let fixture: ComponentFixture<UserHomeGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserHomeGeneralComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserHomeGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
