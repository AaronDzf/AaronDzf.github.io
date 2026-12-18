import React from 'react';
import { Link } from 'react-router-dom';
import { Divider, List, ListItem, ListItemButton, Typography } from '@mui/material';
import { PRIMARY_NAV_LINKS, PROJECT_NAV_LINKS } from '../../data/navigation';
import NavDrawerItem from './NavDrawerItem';

function NavDrawerContent({ isDesktop }) {
  const itemVariant = isDesktop ? 'h4' : 'h5';

  return (
    <div>
      <List>
        {PRIMARY_NAV_LINKS.map((item) => (
          <ListItemButton key={item.to}>
            <Link to={item.to} className="drawer-list-link">
              <NavDrawerItem variant={itemVariant} text={item.label} useRandomDialogue />
            </Link>
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List>
        <ListItem sx={{ paddingBottom: 0 }}>
          <Typography variant="subtitle1">Projects</Typography>
        </ListItem>
        {PROJECT_NAV_LINKS.map((project) => (
          <ListItemButton key={project.id}>
            <Link to={project.to} className="drawer-list-link">
              <NavDrawerItem
                variant={itemVariant}
                text={project.label}
                description={project.description}
                useRandomDialogue={!isDesktop}
              />
            </Link>
          </ListItemButton>
        ))}
      </List>
      <Divider />
    </div>
  );
}

export default NavDrawerContent;
