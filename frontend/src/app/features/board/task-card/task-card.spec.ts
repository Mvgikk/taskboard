import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskItem } from '../../../core/models/task.model';
import { TaskCard } from './task-card';

describe('TaskCard', () => {
  let component: TaskCard;
  let fixture: ComponentFixture<TaskCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCard],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCard);
    const task: TaskItem = {
      id: 1,
      title: 'Review board',
      description: null,
      priority: 'High',
      createdAt: '2026-01-01T00:00:00Z',
      dueDate: null,
      position: 0,
      boardStatusId: 1,
    };
    fixture.componentRef.setInput('task', task);
    fixture.componentRef.setInput('projectKey', 'TEST');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
