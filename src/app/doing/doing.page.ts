import { Component, OnInit } from '@angular/core';
import { ExploreContainerComponentModule } from '../explore-container/explore-container.module';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../core/services/task.service';
import { TaskLayoutComponent } from '../task-layout/task-layout.component';

@Component({
  standalone: true,
  selector: 'app-doing',
  templateUrl: './doing.page.html',
  styleUrls: ['./doing.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule, ExploreContainerComponentModule, TaskLayoutComponent],
})
export class DoingPage implements OnInit {
  listaTareas: any[] = [];

  constructor(private taskService: TaskService) { }

  ngOnInit() {
    console.info("Parte Doing de la aplicación");
  }

  /* Ejecutamos automáticamente para la pestaña "En proceso" */
  ionViewWillEnter() {
    this.mostrarTareas();
  }

  /* Mostramos las tareas en la pestaña Doing */
  mostrarTareas() {
    const tareas = this.taskService.obtenerTareas() || [];

    this.listaTareas = tareas.filter(
      (tarea: any) => tarea.estado === 'Doing' || tarea.estado === 'En proceso'
    );
  }

}
