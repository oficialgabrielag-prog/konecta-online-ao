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
      <Pressable onPress={()=>setTab('Explorar')} accessibilityRole="button" accessibilityLabel="Voltar a Explorar" style={{minHeight:38,justifyContent:'center',alignSelf:'flex-start',paddingHorizontal:2,marginBottom:7}}>
        <Text style={{fontSize:12,fontWeight:'800',color:COLORS.primary}}>←  Explorar</Text>
      </Pressable>
      <View style={{padding:16,marginBottom:14,borderRadius:18,backgroundColor:COLORS.surfaceBlue,borderWidth:1,borderColor:COLORS.border}}>
        <View style={[styles.feedHeader,{marginBottom:5}]}>
          <Text style={[styles.sectionTitle,{fontSize:26,color:COLORS.text}]}>Projetos</Text>
          <Pressable onPress={loadProjects} style={{minHeight:40,justifyContent:'center',paddingHorizontal:10}}><Text style={styles.refresh}>Atualizar</Text></Pressable>
        </View>
        <Text style={{fontSize:13,lineHeight:20,color:COLORS.muted}}>Mostra o que estás a construir e encontra pessoas para levar boas ideias mais longe.</Text>
      </View>
      <TextInput style={[styles.input,{minHeight:48,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingHorizontal:13,backgroundColor:COLORS.surface,color:COLORS.text,marginBottom:10}]} value={projectTitle} onChangeText={setProjectTitle} placeholder="Nome do projeto" placeholderTextColor={COLORS.muted}/>
      <TextInput style={[styles.input,{minHeight:88,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingHorizontal:13,paddingTop:12,backgroundColor:COLORS.surface,color:COLORS.text,marginBottom:10,textAlignVertical:'top'}]} value={projectDescription} onChangeText={setProjectDescription} placeholder="Objetivo e descrição" placeholderTextColor={COLORS.muted}/>
      <Text style={styles.fieldLabel}>Categoria do projeto</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
        {categories.map(category=>
          <Pressable key={category} onPress={()=>setProjectCategory(category)} style={[styles.chatFilter,projectCategory===category&&styles.chatFilterActive]}>
            <Text style={[styles.chatFilterText,projectCategory===category&&{color:COLORS.white}]}>{category}</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.fieldLabel}>Subcategoria / área específica (opcional)</Text>
      <TextInput style={[styles.input,{minHeight:48,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingHorizontal:13,backgroundColor:COLORS.surface,color:COLORS.text,marginBottom:10}]} value={projectSubcategory} onChangeText={setProjectSubcategory} placeholder="Ex.: programação, agricultura, saúde materna…" placeholderTextColor={COLORS.muted}/>
      <Pressable style={[styles.chatFilter,{alignSelf:'flex-start',marginBottom:10}]} onPress={()=>chooseEntityCover('projects')} disabled={organizationMediaBusy}>
        <Text style={styles.chatFilterText}>{projectCoverUrl?'Capa do projeto selecionada':'＋ Escolher capa da galeria'}</Text>
      </Pressable>
      {projectCoverUrl?<Image source={{uri:projectCoverUrl}} style={{width:'100%',height:150,borderRadius:12,marginBottom:10}}/>:null}
      <Action title={projectBusy?'A criar…':'Criar projeto'} onPress={createProject} disabled={projectBusy}/>
      <TextInput style={[styles.input,{minHeight:48,borderRadius:12,borderWidth:1,borderColor:COLORS.border,paddingHorizontal:13,backgroundColor:COLORS.surface,color:COLORS.text,marginTop:10,marginBottom:10}]} value={projectApplicationMessage} onChangeText={setProjectApplicationMessage} placeholder="Mensagem para candidatura" placeholderTextColor={COLORS.muted}/>
      {projectsLoading?<ActivityIndicator color={COLORS.navy}/>:
        <View>
          {projects.map(project=>
            <Pressable
              key={project.id}
              onPress={()=>{setSelectedEntity({kind:'project',id:project.id,returnTab:'Projetos'});setTab('Detalhes');}}
              style={{backgroundColor:COLORS.surface,borderRadius:18,padding:16,marginTop:12,borderWidth:1,borderColor:COLORS.border}}
            >
              {project.cover_url?<Image source={{uri:project.cover_url}} style={{width:'100%',height:160,borderRadius:14,marginBottom:12}}/>:null}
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
