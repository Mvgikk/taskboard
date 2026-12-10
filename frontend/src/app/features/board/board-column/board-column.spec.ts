import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BoardColumn as BoardColumnModel } from '../../../core/models/board.model';
import { BoardColumn } from './board-column';

describe('BoardColumn', () => {
  let component: BoardColumn;
  let fixture: ComponentFixture<BoardColumn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoardColumn],
    }).compileComponents();

    fixture = TestBed.createComponent(BoardColumn);
    const column: BoardColumnModel = {
      id: 1,
      name: 'To do',
      color: '#64748b',
      position: 0,
      tasks: [],
    };
    fixture.componentRef.setInput('column', column);
    fixture.componentRef.setInput('projectKey', 'TEST');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
