import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainComponentn } from './main.component';

describe('MainComponentn', () => {
  let component: MainComponentn;
  let fixture: ComponentFixture<MainComponentn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainComponentn],
    }).compileComponents();

    fixture = TestBed.createComponent(MainComponentn);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
