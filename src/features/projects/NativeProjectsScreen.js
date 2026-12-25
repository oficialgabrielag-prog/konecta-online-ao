import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Text } from '../../components/native/NativeTypography';

export default function NativeProjectsScreen({
  state,
  styles,
  COLORS,
  Action,
  Image,
  loadProjects,
  createProject,
  applyToProject,
  chooseEntityCover,
  setSelectedEntity,
  setTab
}) {
  const {
    projects,
    projectsLoading,
    projectTitle,
    setProjectTitle,
    projectDescription,
    setProjectDescription,
    projectCategory,
    setProjectCategory,
    projectSubcategory,
    setProjectSubcategory,
    projectCoverUrl,
    projectApplicationMessage,
    setProjectApplicationMessage,
    projectBusy,
    organizationMediaBusy,
    session
  } = state;
  const categories=['Educação','Tecnologia','Sustentabilidade','Saúde Comunitária','Empreendedorismo','Cultura e Artes'];

  return (
    <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:28}}>
      <View style={styles.feedHeader}>
        <Text style={styles.sectionTitle}>Projetos</Text>
        <Pressable onPress={loadProjects}><Text style={styles.refresh}>Atualizar</Text></Pressable>
      </View>
      <TextInput style={styles.input} value={projectTitle} onChangeText={setProjectTitle} placeholder="Nome do projeto" placeholderTextColor={COLORS.muted}/>
      <TextInput style={styles.input} value={projectDescription} onChangeText={setProjectDescription} placeholder="Objetivo e descrição" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.fieldLabel}>Categoria do projeto</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
        {categories.map(category=>
          <Pressable key={category} onPress={()=>setProjectCategory(category)} style={[styles.chatFilter,projectCategory===category&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,projectCategory===category&&{color:COLORS.white}]}>{category}</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
      <TextInput style={styles.input} value={projectSubcategory} onChangeText={setProjectSubcategory} placeholder="Ex.: programação, agricultura, saúde materna…" placeholderTextColor={COLORS.muted}/>
      <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('projects')} disabled={organizationMediaBusy}>
        <Text style={styles.chatFilterText}>{projectCoverUrl?'Capa do projeto selecionada':'＋ Escolher capa da galeria'}</Text>
      </Pressable>
      {projectCoverUrl?<Image source={{uri:projectCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/>:null}
      <Action title={projectBusy?'A criar…':'Criar projeto'} onPress={createProject} disabled={projectBusy}/>
      <TextInput style={styles.input} value={projectApplicationMessage} onChangeText={setProjectApplicationMessage} placeholder="Mensagem para candidatura" placeholderTextColor={COLORS.muted}/>
      {projectsLoading?<ActivityIndicator color={COLORS.navy}/>:
        <View>
          {projects.map(project=>
            <Pressable
              key={project.id}
              onPress={()=>{setSelectedEntity({kind:'project',id:project.id,returnTab:'Projetos'});setTab('Detalhes');}}
              style={{backgroundColor:COLORS.white,borderRadius:16,padding:15,marginTop:12,borderWidth:1,borderColor:COLORS.line}}
            >
              {project.cover_url?<Image source={{uri:project.cover_url}} style={{width:'100%',height:145,borderRadius:12,marginBottom:10}}/>:null}
              <Text style={styles.author}>{project.title}</Text>
              <Text style={styles.date}>{project.category||'Geral'} · {project.members_count||0} membros · {project.tasks_count||0} tarefas</Text>
              <Text style={styles.postBody}>{project.description||project.summary||'Projeto da comunidade KONECTA.'}</Text>
              <Text style={styles.date}>Liderado por {project.owner?.display_name||'Membro KONECTA'}</Text>
              {project.owner_id!==session?.user?.id?
                <Action title="Enviar candidatura" secondary onPress={()=>applyToProject(project.id)} disabled={projectBusy}/>:
                <Text style={styles.date}>És o responsável por este projeto.</Text>}
            </Pressable>
          )}
          {!projects.length?<Text style={styles.empty}>Ainda não existem projetos publicados.</Text>:null}
        </View>
      }
    </ScrollView>
  );
}
